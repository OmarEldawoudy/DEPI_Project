using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using MedicalStore.Api.Enums;
using MedicalStore_Api.Data;
using MedicalStore_Api.Payments;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace MedicalStore_Api.Services.Implementations
{
    public class PaymentService : IPaymentService
    {
        private readonly AppDbContext _context;
        private readonly HttpClient _http;
        private readonly PaymobOptions _options;
        private readonly ILogger<PaymentService> _logger;

        public PaymentService(
            AppDbContext context,
            HttpClient http,
            IOptions<PaymobOptions> options,
            ILogger<PaymentService> logger)
        {
            _context = context;
            _http = http;
            _options = options.Value;
            _logger = logger;
        }

        // 1) Create the payment and return Paymob's hosted page URL.
        public async Task<string?> CreateCheckoutUrlAsync(int orderId, int userId)
        {
            if (string.IsNullOrWhiteSpace(_options.SecretKey) ||
                string.IsNullOrWhiteSpace(_options.PublicKey) ||
                _options.CardIntegrationId <= 0 ||
                string.IsNullOrWhiteSpace(_options.ApiPublicUrl))
            {
                throw new InvalidOperationException(
                    "Paymob is not configured. Set the Paymob values in User Secrets.");
            }

            // The amount always comes from OUR database, never from the browser.
            var order = await _context.Orders.FirstOrDefaultAsync(o =>
                o.Id == orderId && o.UserId == userId);

            if (order == null ||
                order.PaymentMethod != PaymentMethod.Card ||
                order.PaymentStatus == PaymentStatus.Paid ||
                order.Status == OrderStatus.Cancelled ||
                order.Total <= 0)
                return null;

            long amountCents = (long)Math.Round(
                order.Total * 100m, 0, MidpointRounding.AwayFromZero);

            // A new reference for each attempt, so a retry never collides.
            var reference = $"{order.OrderNumber}~{Guid.NewGuid().ToString("N")[..6]}";

            var names = (order.CustomerName ?? "").Trim()
                .Split(' ', 2, StringSplitOptions.RemoveEmptyEntries);
            var firstName = names.Length > 0 ? names[0] : "Customer";
            var lastName = names.Length > 1 ? names[1] : "NA";

            var payload = new
            {
                amount = amountCents,
                currency = "EGP",
                payment_methods = new[] { _options.CardIntegrationId },
                items = new[]
                {
                    new
                    {
                        name = $"Order {order.OrderNumber}",
                        amount = amountCents,
                        description = "Medical store order",
                        quantity = 1
                    }
                },
                special_reference = reference,
                billing_data = new
                {
                    first_name = firstName,
                    last_name = lastName,
                    email = order.Email,
                    phone_number = order.Phone,
                    apartment = "NA",
                    floor = "NA",
                    street = "NA",
                    building = "NA",
                    shipping_method = "NA",
                    postal_code = "NA",
                    city = string.IsNullOrWhiteSpace(order.City) ? "NA" : order.City,
                    state = "NA",
                    country = "EG"
                },
                notification_url =
                    $"{_options.ApiPublicUrl.TrimEnd('/')}/api/Payments/webhook",
                redirection_url =
                    $"{_options.FrontendUrl.TrimEnd('/')}/payment/result?orderId={order.Id}"
            };

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                $"{_options.BaseUrl.TrimEnd('/')}/v1/intention/");

            // Paymob uses the word "Token", not "Bearer".
            request.Headers.Authorization =
                new AuthenticationHeaderValue("Token", _options.SecretKey);
            request.Content = JsonContent.Create(payload);

            using var response = await _http.SendAsync(request);
            var body = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError(
                    "Paymob intention failed: {Status} {Body}",
                    (int)response.StatusCode, body);
                return null;
            }

            using var doc = JsonDocument.Parse(body);

            if (!doc.RootElement.TryGetProperty("client_secret", out var cs) ||
                string.IsNullOrWhiteSpace(cs.GetString()))
                return null;

            return $"{_options.CheckoutBaseUrl.TrimEnd('/')}/?publicKey={Uri.EscapeDataString(_options.PublicKey)}&clientSecret={Uri.EscapeDataString(cs.GetString()!)}";
        }

        // 2) Paymob tells us the result (server to server).
        public async Task<bool> HandleCallbackAsync(
            JsonElement root, string? receivedHmac)
        {
            if (string.IsNullOrWhiteSpace(_options.HmacSecret))
                return false;

            if (root.ValueKind != JsonValueKind.Object)
                return false;

            // Other callback types (for example saved-card tokens) are not used here.
            if (root.TryGetProperty("type", out var typeEl) &&
                !string.Equals(typeEl.GetString(), "TRANSACTION",
                    StringComparison.OrdinalIgnoreCase))
                return true;

            if (!root.TryGetProperty("obj", out var obj) ||
                obj.ValueKind != JsonValueKind.Object)
                return false;

            if (!IsHmacValid(obj, receivedHmac))
                return false;

            // From here on the data is really from Paymob.
            if (!obj.TryGetProperty("order", out var paymobOrder) ||
                !paymobOrder.TryGetProperty("merchant_order_id", out var refEl))
                return true; // Not one of our payments. Acknowledge and ignore.

            var reference = refEl.ToString();
            var orderNumber = reference.Split('~')[0];

            // Refunds / voids / auth-only are not a normal payment.
            if (GetBool(obj, "is_refunded") ||
                GetBool(obj, "is_voided") ||
                GetBool(obj, "is_auth") ||
                GetBool(obj, "pending"))
                return true;

            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);

            if (order == null)
                return true;

            // Duplicate callback: already paid, do nothing.
            if (order.PaymentStatus == PaymentStatus.Paid)
                return true;

            if (GetBool(obj, "success"))
            {
                long paidCents = obj.GetProperty("amount_cents").GetInt64();
                long expectedCents = (long)Math.Round(
                    order.Total * 100m, 0, MidpointRounding.AwayFromZero);
                var currency = obj.GetProperty("currency").GetString();
                var integrationId = obj.GetProperty("integration_id").GetInt32();

                if (paidCents != expectedCents ||
                    !string.Equals(currency, "EGP", StringComparison.OrdinalIgnoreCase) ||
                    integrationId != _options.CardIntegrationId ||
                    order.PaymentMethod != PaymentMethod.Card)
                {
                    _logger.LogWarning(
                        "Paymob callback rejected for {Order}: amount/currency/integration mismatch",
                        orderNumber);
                    return true;
                }

                order.PaymentStatus = PaymentStatus.Paid;
                order.PaymobTransactionId = obj.GetProperty("id").GetInt64();
                order.PaidAtUtc = DateTime.UtcNow;
            }
            else
            {
                order.PaymentStatus = PaymentStatus.Failed;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        private bool IsHmacValid(JsonElement obj, string? receivedHmac)
        {
            if (string.IsNullOrWhiteSpace(receivedHmac))
                return false;

            try
            {
                var order = obj.GetProperty("order");
                var source = obj.GetProperty("source_data");

                // Exact order required by Paymob.
                string[] parts =
                {
                    Raw(obj, "amount_cents"),
                    Raw(obj, "created_at"),
                    Raw(obj, "currency"),
                    Raw(obj, "error_occured"),
                    Raw(obj, "has_parent_transaction"),
                    Raw(obj, "id"),
                    Raw(obj, "integration_id"),
                    Raw(obj, "is_3d_secure"),
                    Raw(obj, "is_auth"),
                    Raw(obj, "is_capture"),
                    Raw(obj, "is_refunded"),
                    Raw(obj, "is_standalone_payment"),
                    Raw(obj, "is_voided"),
                    Raw(order, "id"),
                    Raw(obj, "owner"),
                    Raw(obj, "pending"),
                    Raw(source, "pan"),
                    Raw(source, "sub_type"),
                    Raw(source, "type"),
                    Raw(obj, "success")
                };

                var text = string.Concat(parts);

                using var hmac = new HMACSHA512(
                    Encoding.UTF8.GetBytes(_options.HmacSecret));

                var computed = Convert.ToHexString(
                    hmac.ComputeHash(Encoding.UTF8.GetBytes(text)))
                    .ToLowerInvariant();

                return CryptographicOperations.FixedTimeEquals(
                    Encoding.UTF8.GetBytes(computed),
                    Encoding.UTF8.GetBytes(receivedHmac.Trim().ToLowerInvariant()));
            }
            catch (Exception)
            {
                return false;
            }
        }

        // true / false in lowercase, numbers as they are, strings as they are.
        private static string Raw(JsonElement parent, string name)
        {
            var el = parent.GetProperty(name);

            return el.ValueKind switch
            {
                JsonValueKind.True => "true",
                JsonValueKind.False => "false",
                JsonValueKind.String => el.GetString() ?? "",
                _ => el.GetRawText()
            };
        }

        private static bool GetBool(JsonElement parent, string name)
        {
            return parent.TryGetProperty(name, out var el) &&
                   el.ValueKind == JsonValueKind.True;
        }
    }
}

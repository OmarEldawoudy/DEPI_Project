namespace MedicalStore_Api.Payments
{
    // Values come from User Secrets (never hard-coded, never in appsettings.json).
    public class PaymobOptions
    {
        public const string SectionName = "Paymob";

        // Egypt API base. Test mode and live mode use the same URL;
        // the mode is decided by the keys and the integration id you use.
        public string BaseUrl { get; set; } = "https://accept.paymob.com";

        // Paymob's hosted checkout page for Egypt.
        public string CheckoutBaseUrl { get; set; } = "https://eg.checkout.paymob.com";

        public string SecretKey { get; set; } = string.Empty;
        public string PublicKey { get; set; } = string.Empty;
        public string HmacSecret { get; set; } = string.Empty;

        // Card integration id from Paymob dashboard (Test mode).
        public int CardIntegrationId { get; set; }

        // Public https address of THIS API (ngrok), used for the webhook.
        public string ApiPublicUrl { get; set; } = string.Empty;

        // React app address, used for the page the customer returns to.
        public string FrontendUrl { get; set; } = "http://localhost:5173";
    }
}

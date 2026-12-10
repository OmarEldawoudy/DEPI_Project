using System.Text.Json;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IPaymentService
    {
        // Creates a Paymob payment for one of the user's own orders
        // and returns the hosted checkout URL (null if not payable).
        Task<string?> CreateCheckoutUrlAsync(int orderId, int userId);

        // Handles the server-to-server callback from Paymob.
        // Returns false when the HMAC or the data is not valid.
        Task<bool> HandleCallbackAsync(JsonElement root, string? receivedHmac);
    }
}

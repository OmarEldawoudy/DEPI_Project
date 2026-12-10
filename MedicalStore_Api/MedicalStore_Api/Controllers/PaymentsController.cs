using System.Security.Claims;
using System.Text.Json;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PaymentsController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentsController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        // POST: api/Payments/orders/5/checkout
        // The customer pays for his own order. Returns Paymob's page URL.
        [HttpPost("orders/{orderId:int}/checkout")]
        public async Task<IActionResult> Checkout(int orderId)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            var url = await _paymentService.CreateCheckoutUrlAsync(orderId, userId);

            if (url == null)
            {
                return BadRequest(new
                {
                    message = "Online payment could not be started for this order."
                });
            }

            return Ok(new { checkoutUrl = url });
        }

        // POST: api/Payments/webhook
        // Called by Paymob servers (no login). Protected by the HMAC check.
        [AllowAnonymous]
        [HttpPost("webhook")]
        public async Task<IActionResult> Webhook(
            [FromBody] JsonElement body,
            [FromQuery] string? hmac)
        {
            var ok = await _paymentService.HandleCallbackAsync(body, hmac);

            if (!ok)
                return Unauthorized();

            return Ok();
        }
    }
}

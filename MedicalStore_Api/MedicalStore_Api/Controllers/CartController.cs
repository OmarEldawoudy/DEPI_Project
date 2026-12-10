using MedicalStore_Api.DTOs.Cart;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using MedicalStore_Api.Services.Interfaces;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        // GET: api/Cart
        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var cart = await _cartService.GetCartAsync(userId);

            return Ok(cart);
        }

        // POST: api/Cart/items
        [HttpPost("items")]
        public async Task<IActionResult> AddItem(CartItemCreateDto dto)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var cart = await _cartService.AddItemAsync(userId, dto);

            if (cart == null)
                return BadRequest(new
                {
                    message = "Product is unavailable or there is not enough stock."
                });

            return Ok(cart);
        }

        // PUT: api/Cart/items/5
        [HttpPut("items/{itemId:int}")]
        public async Task<IActionResult> UpdateItem(
            int itemId,
            CartItemUpdateDto dto)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var updated = await _cartService.UpdateItemAsync(
                userId,
                itemId,
                dto);

            if (!updated)
                return BadRequest(new
                {
                    message = "Cart item not found, product unavailable, or insufficient stock."
                });

            return NoContent();
        }

        // DELETE: api/Cart/items/5
        [HttpDelete("items/{itemId:int}")]
        public async Task<IActionResult> RemoveItem(int itemId)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var removed = await _cartService.RemoveItemAsync(
                userId,
                itemId);

            if (!removed)
                return NotFound(new { message = "Cart item not found." });

            return NoContent();
        }

        // DELETE: api/Cart
        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized();

            var cleared = await _cartService.ClearCartAsync(userId);

            if (!cleared)
                return NotFound(new { message = "Cart not found." });

            return NoContent();
        }

        private bool TryGetUserId(out int userId)
        {
            var userIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            return int.TryParse(userIdValue, out userId);
        }
    }
}

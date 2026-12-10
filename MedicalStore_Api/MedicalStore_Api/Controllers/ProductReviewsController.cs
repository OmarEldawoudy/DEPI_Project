using MedicalStore_Api.DTOs.Products.ProductReviews;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MedicalStore_Api.Controllers
{
    [Route("api/products/{productId:int}/reviews")]
    [ApiController]
    public class ProductReviewsController : ControllerBase
    {
        private readonly IProductReviewService _reviewService;

        public ProductReviewsController(IProductReviewService reviewService)
        {
            _reviewService = reviewService;
        }

        private int GetCurrentUserId()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            return int.TryParse(userId, out int id) ? id : 0;
        }

        // Public: Get reviews for a product
        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetByProductId(int productId)
        {
            var reviews = await _reviewService.GetByProductIdAsync(productId);

            return Ok(reviews);
        }

        // Authenticated customer: Add review
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create(
            int productId,
            ProductReviewCreateDto dto)
        {
            var userId = GetCurrentUserId();

            if (userId == 0)
                return Unauthorized();

            var review = await _reviewService.CreateAsync(
                userId,
                productId,
                dto);

            if (review == null)
            {
                return BadRequest(new
                {
                    message = "Unable to add review. Check that the product is available and you have not already reviewed it."
                });
            }

            return CreatedAtAction(
                nameof(GetByProductId),
                new { productId },
                review);
        }

        // Authenticated customer: Delete own review
        [HttpDelete("~/api/ProductReviews/{reviewId:int}")]
        [Authorize]
        public async Task<IActionResult> Delete(int reviewId)
        {
            var userId = GetCurrentUserId();

            if (userId == 0)
                return Unauthorized();

            var deleted = await _reviewService.DeleteAsync(reviewId, userId);

            if (!deleted)
            {
                return NotFound(new
                {
                    message = "Review not found or you are not allowed to delete it."
                });
            }

            return Ok(new
            {
                message = "Review deleted successfully."
            });
        }
    }
}

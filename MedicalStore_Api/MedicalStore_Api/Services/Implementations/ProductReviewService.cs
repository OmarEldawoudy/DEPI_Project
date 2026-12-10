using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Products.ProductReviews;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
namespace MedicalStore_Api.Services.Implementations
{
    public class ProductReviewService : IProductReviewService
    {
        private readonly AppDbContext _context;

        public ProductReviewService(AppDbContext context)
        {
            _context = context;
        }

        // Get all reviews for a product
        public async Task<List<ProductReviewReadDto>> GetByProductIdAsync(
            int productId)
        {
            var productExists = await _context.Products
                .AnyAsync(p => p.Id == productId && p.IsActive && p.IsApproved);

            if (!productExists)
                return new List<ProductReviewReadDto>();

            var reviews = await _context.ProductReviews
                .AsNoTracking()
                .Include(r => r.User)
                .Where(r => r.ProductId == productId)
                .OrderByDescending(r => r.CreatedAtUtc)
                .ToListAsync();

            return reviews.Select(MapToReadDto).ToList();
        }

        // Customer creates one review per product
        public async Task<ProductReviewReadDto?> CreateAsync(
            int userId,
            int productId,
            ProductReviewCreateDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);

            if (user == null)
                return null;

            var product = await _context.Products
                .FirstOrDefaultAsync(p =>
                    p.Id == productId &&
                    p.IsActive &&
                    p.IsApproved);

            if (product == null)
                return null;

            // Prevent duplicate reviews from the same user
            var alreadyReviewed = await _context.ProductReviews
                .AnyAsync(r =>
                    r.UserId == userId &&
                    r.ProductId == productId);

            if (alreadyReviewed)
                return null;

            var review = new ProductReview
            {
                ProductId = productId,
                UserId = userId,
                Rating = dto.Rating,
                Comment = dto.Comment?.Trim(),
                CreatedAtUtc = DateTime.UtcNow
            };

            _context.ProductReviews.Add(review);

            await _context.SaveChangesAsync();

            review.User = user;

            return MapToReadDto(review);
        }

        // Customer can delete only their own review
        public async Task<bool> DeleteAsync(int reviewId, int userId)
        {
            var review = await _context.ProductReviews
                .FirstOrDefaultAsync(r =>
                    r.Id == reviewId &&
                    r.UserId == userId);

            if (review == null)
                return false;

            _context.ProductReviews.Remove(review);

            await _context.SaveChangesAsync();

            return true;
        }

        private static ProductReviewReadDto MapToReadDto(
            ProductReview review)
        {
            return new ProductReviewReadDto
            {
                Id = review.Id,
                ProductId = review.ProductId,
                UserId = review.UserId,
                UserName = review.User?.FullName ?? "Customer",
                Rating = review.Rating,
                Comment = review.Comment,
                CreatedAtUtc = review.CreatedAtUtc
            };
        }
    }
}

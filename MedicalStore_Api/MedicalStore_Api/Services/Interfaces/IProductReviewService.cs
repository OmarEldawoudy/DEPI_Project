using MedicalStore_Api.DTOs.Products.ProductReviews;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IProductReviewService
    {
        Task<List<ProductReviewReadDto>> GetByProductIdAsync(int productId);

        Task<ProductReviewReadDto?> CreateAsync(
            int userId,
            int productId,
            ProductReviewCreateDto dto);

        Task<bool> DeleteAsync(int reviewId, int userId);
    }
}

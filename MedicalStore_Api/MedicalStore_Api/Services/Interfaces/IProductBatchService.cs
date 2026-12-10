using MedicalStore_Api.DTOs.Inventory;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IProductBatchService
    {
        Task<List<ProductBatchReadDto>> GetAllAsync();

        Task<ProductBatchReadDto?> GetByIdAsync(int id);

        Task<List<ProductBatchReadDto>> GetByProductIdAsync(int productId);

        Task<(ProductBatchReadDto? Result, string? Error)> CreateAsync(
            ProductBatchCreateDto dto,
            int userId);

        Task<bool> UpdateAsync(int id, ProductBatchUpdateDto dto);
        // Batches that are expired or expire within the next 'days' days.
        Task<List<ProductBatchReadDto>> GetExpiringAsync(int days);
    }
}

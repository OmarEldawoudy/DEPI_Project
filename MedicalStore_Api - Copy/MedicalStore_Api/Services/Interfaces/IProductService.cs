using MedicalStore_Api.DTOs.Products;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IProductService
    {
        Task<List<ProductReadDto>> GetAllAsync();

        Task<ProductReadDto?> GetByIdAsync(int id);

        Task<ProductReadDto> CreateAsync(ProductCreateDto dto);

        Task<bool> UpdateAsync(int id, ProductUpdateDto dto);

        Task<bool> DeleteAsync(int id);
        Task<List<ProductReadDto>> GetPendingAsync();

        Task<bool> ApproveAsync(int id);
    }
}

using MedicalStore_Api.DTOs.Common;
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
        // Server-side search, sort and paging for the products page.
        Task<PagedResultDto<ProductReadDto>> SearchAsync(ProductQueryDto query);
        // Store the image path on the product after the file is saved.
        Task<string?> SetImageAsync(int id, string imageUrl);
        Task<List<ProductReadDto>> GetPendingAsync();

        Task<bool> ApproveAsync(int id);
    }
}

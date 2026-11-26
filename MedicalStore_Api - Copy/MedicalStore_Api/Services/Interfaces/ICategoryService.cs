using MedicalStore_Api.DTOs.Categories;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface ICategoryService
    {
        Task<List<CategoryReadDto>> GetAllAsync();

        Task<CategoryReadDto?> GetByIdAsync(int id);

        Task<CategoryReadDto?> CreateAsync(CategoryCreateDto dto);

        Task<bool> UpdateAsync(int id, CategoryUpdateDto dto);

        Task<bool> DeleteAsync(int id);

    }
}

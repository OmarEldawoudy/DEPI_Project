using MedicalStore_Api.DTOs.Suppliers;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface ISupplierService
    {
        
            Task<List<SupplierReadDto>> GetAllAsync();

            Task<SupplierReadDto?> GetByIdAsync(int id);

            Task<SupplierReadDto?> CreateAsync(SupplierCreateDto dto);

            Task<bool> UpdateAsync(int id, SupplierUpdateDto dto);

            Task<bool> DeleteAsync(int id);
     }
  
}


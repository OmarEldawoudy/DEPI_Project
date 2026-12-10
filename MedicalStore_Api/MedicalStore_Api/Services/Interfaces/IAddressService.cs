using MedicalStore_Api.DTOs.Addresses;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IAddressService
    { // Get all addresses belonging to the current user
        Task<List<AddressReadDto>> GetMyAddressesAsync(int userId);

        // Get one address belonging to the current user
        Task<AddressReadDto?> GetByIdAsync(int id, int userId);

        // Create a new address for the current user
        Task<AddressReadDto?> CreateAsync(
            int userId,
            AddressCreateDto dto
        );

        // Update an address belonging to the current user
        Task<bool> UpdateAsync(
            int id,
            int userId,
            AddressUpdateDto dto
        );

        // Delete an address belonging to the current user
        Task<bool> DeleteAsync(int id, int userId);
    }
}

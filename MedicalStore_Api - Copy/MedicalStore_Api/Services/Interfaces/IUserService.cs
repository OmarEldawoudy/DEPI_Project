using MedicalStore_Api.DTOs.Users;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IUserService
    {
        Task<UserReadDto?> RegisterAsync(UserRegisterDto dto);

        Task<UserReadDto?> GetByIdAsync(int id);

        Task<bool> UpdateAsync(int id, UserUpdateDto dto);

        Task<bool> ChangePasswordAsync(int id, ChangePasswordDto dto);
    }
}

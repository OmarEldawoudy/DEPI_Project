using MedicalStore_Api.DTOs.Authentication;
using MedicalStore_Api.DTOs.Users;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IAuthService
    {
        
            Task<AuthResponseDto?> LoginAsync(UserLoginDto dto);
        }
    }


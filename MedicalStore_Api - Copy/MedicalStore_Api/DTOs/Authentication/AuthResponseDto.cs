using MedicalStore_Api.DTOs.Users;

namespace MedicalStore_Api.DTOs.Authentication
{
    public class AuthResponseDto
    {
        public string Token { get; set; } = string.Empty;

        public DateTime ExpiresAtUtc { get; set; }

        public UserReadDto User { get; set; } = new();
    }
}

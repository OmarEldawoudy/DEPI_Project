using MedicalStore.Api.Enums;

namespace MedicalStore_Api.DTOs.Users
{
    public class UserReadDto
    {

        public int Id { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public UserRole Role { get; set; }

        public DateTime CreatedAtUtc { get; set; }

    }
}

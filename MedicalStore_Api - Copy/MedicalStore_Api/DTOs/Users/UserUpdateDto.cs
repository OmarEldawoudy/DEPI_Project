using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Users
{
    public class UserUpdateDto
    {

        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        public string? Phone { get; set; }
    }
}

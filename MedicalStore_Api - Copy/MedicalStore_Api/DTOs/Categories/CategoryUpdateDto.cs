using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Categories
{
    public class CategoryUpdateDto
    {

        [Required]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string? Color { get; set; }

        public bool IsActive { get; set; }

    }
}

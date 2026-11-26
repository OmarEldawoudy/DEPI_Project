using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Suppliers
{
    public class SupplierUpdateDto
    {
        [Required]
        [StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [StringLength(100)]
        public string? ContactPerson { get; set; }

        [Required]
        [StringLength(30)]
        public string Phone { get; set; } = string.Empty;

        [EmailAddress]
        public string? Email { get; set; }

        [StringLength(300)]
        public string? Address { get; set; }

        public bool IsActive { get; set; }
    }
}

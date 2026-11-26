using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class ProductBatchUpdateDto
    {
        [Required]
        [StringLength(100)]
        public string BatchNumber { get; set; } = string.Empty;

        public DateTime? ManufactureDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        public bool IsActive { get; set; }
    }
}

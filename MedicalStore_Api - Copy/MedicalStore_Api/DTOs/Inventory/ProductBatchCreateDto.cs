using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class ProductBatchCreateDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        public int? SupplierId { get; set; }

        [Required]
        [StringLength(100)]
        public string BatchNumber { get; set; } = string.Empty;

        public DateTime? ManufactureDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        [Range(1, 1000000)]
        public int QuantityReceived { get; set; }

        [Range(0.01, 999999999)]
        public decimal PurchasePrice { get; set; }
    }
}

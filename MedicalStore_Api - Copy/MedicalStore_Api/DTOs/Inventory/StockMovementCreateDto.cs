using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class StockMovementCreateDto
    {
        [Required]
        public int ProductBatchId { get; set; }

        [Required]
        public StockMovementType MovementType { get; set; }

        [Range(1, 1000000)]
        public int Quantity { get; set; }

        public decimal? UnitCost { get; set; }

        [StringLength(100)]
        public string? ReferenceNumber { get; set; }

        [StringLength(500)]
        public string? Notes { get; set; }
    }
}

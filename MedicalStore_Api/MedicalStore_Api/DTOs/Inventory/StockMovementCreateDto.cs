
using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class StockMovementCreateDto
    {
        [Range(1, int.MaxValue)]
        public int ProductBatchId { get; set; }

        [Required]
        [EnumDataType(typeof(StockMovementType))]
        public StockMovementType MovementType { get; set; }

        [Range(1, 1000000)]
        public int Quantity { get; set; }

        [Range(typeof(decimal), "0", "999999999999")]
        public decimal? UnitCost { get; set; }

        [StringLength(100)]
        public string? ReferenceNumber { get; set; }

        [StringLength(500)]
        public string? Notes { get; set; }

        public bool? IsIncrease { get; set; }
    }
}

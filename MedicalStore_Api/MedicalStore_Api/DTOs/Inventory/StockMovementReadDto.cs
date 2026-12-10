using MedicalStore.Api.Enums;

namespace MedicalStore_Api.DTOs.Inventory
{
    public class StockMovementReadDto
    {
        public int Id { get; set; }

        public int ProductBatchId { get; set; }

        public string ProductName { get; set; } = string.Empty;

        public string BatchNumber { get; set; } = string.Empty;

        public StockMovementType MovementType { get; set; }

        public int Quantity { get; set; }

        public decimal? UnitCost { get; set; }

        public string? ReferenceNumber { get; set; }

        public string? Notes { get; set; }
        public bool? IsIncrease { get; set; }

        public DateTime MovementDateUtc { get; set; }

        public string? CreatedByUserName { get; set; }
    }
}

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderItemBatchReadDto
    {
        public int ProductBatchId { get; set; }

        public string BatchNumber { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitCost { get; set; }

    }
}

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderItemBatchReadDto
    {
        // Id of the sold allocation. The return endpoint needs it.
        public int Id { get; set; }

        public int ProductBatchId { get; set; }

        public string BatchNumber { get; set; } = string.Empty;

        public int Quantity { get; set; }

        public decimal UnitCost { get; set; }

    }
}

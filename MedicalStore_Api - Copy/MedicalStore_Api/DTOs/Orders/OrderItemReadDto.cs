namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderItemReadDto
    {
        public int Id { get; set; }

        public int? ProductId { get; set; }

        public string ProductName { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }

        public string? CategoryName { get; set; }

        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }

        public decimal TotalPrice { get; set; }

        public List<OrderItemBatchReadDto> Batches { get; set; } = new();
    }
}

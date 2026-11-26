using MedicalStore.Api.Enums;

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderReadDto
    {
        public int Id { get; set; }

        public string OrderNumber { get; set; } = string.Empty;

        public string CustomerName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string ShippingAddress { get; set; } = string.Empty;

        public string? Notes { get; set; }

        public OrderType OrderType { get; set; }

        public DateTime OrderDateUtc { get; set; }

        public decimal Subtotal { get; set; }

        public decimal ShippingCost { get; set; }

        public decimal Total { get; set; }

        public PaymentMethod PaymentMethod { get; set; }

        public PaymentStatus PaymentStatus { get; set; }

        public OrderStatus Status { get; set; }

        public List<OrderItemReadDto> Items { get; set; } = new();
    }
}

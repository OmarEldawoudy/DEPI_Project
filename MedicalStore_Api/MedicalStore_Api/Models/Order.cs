using System.ComponentModel.DataAnnotations;
using MedicalStore.Api.Enums;

namespace MedicalStore.Api.Models;

public class Order
{
    public int Id { get; set; }

    [Required, MaxLength(40)]
    public string OrderNumber { get; set; } = string.Empty;

    // Nullable to support guest checkout.


    [Required, MaxLength(150)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, EmailAddress, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Phone { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string City { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string ShippingAddress { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? Notes { get; set; }

    public OrderType OrderType { get; set; }

    public DateTime OrderDateUtc { get; set; } = DateTime.UtcNow;

    public decimal Subtotal { get; set; }

    public decimal ShippingCost { get; set; }

    public decimal Total { get; set; }

    public PaymentMethod PaymentMethod { get; set; }

    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;

    // Online payment (Paymob). Only a transaction id and a date are stored.
    // No card data is ever stored in this project.
    public long? PaymobTransactionId { get; set; }

    public DateTime? PaidAtUtc { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    // navigation properties with user
    public int? UserId { get; set; }
    public User? User { get; set; }
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

}

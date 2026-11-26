using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderCreateDto
    {
        [Required]
        [StringLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Phone]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        [Required]
        [StringLength(300)]
        public string ShippingAddress { get; set; } = string.Empty;

        [StringLength(500)]
        public string? Notes { get; set; }

        [Required]
        public OrderType OrderType { get; set; }

        [Required]
        public PaymentMethod PaymentMethod { get; set; }

        [Required]
        [MinLength(1)]
        public List<OrderItemCreateDto> Items { get; set; } = new();
    }
}

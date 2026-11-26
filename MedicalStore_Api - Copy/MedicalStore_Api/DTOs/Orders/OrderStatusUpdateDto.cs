using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderStatusUpdateDto
    {
        [Required]
        public OrderStatus Status { get; set; }
    }
}

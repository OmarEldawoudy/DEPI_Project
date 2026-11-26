using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Orders
{
    public class OrderItemCreateDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 100000)]
        public int Quantity { get; set; }
    }
}

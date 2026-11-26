using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Cart
{
    public class CartItemCreateDto
    {
        [Required]
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, 100000)]
        public int Quantity { get; set; }
    }
}

using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Cart
{
    public class CartItemUpdateDto
    {
        [Range(1, 100000)]
        public int Quantity { get; set; }
    }
}

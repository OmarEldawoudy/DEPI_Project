namespace MedicalStore_Api.DTOs.Cart
{
    public class CartReadDto
    {
        public int Id { get; set; }

        public List<CartItemReadDto> Items { get; set; } = new();

        public decimal Subtotal { get; set; }

        public int TotalItems { get; set; }
    }
}

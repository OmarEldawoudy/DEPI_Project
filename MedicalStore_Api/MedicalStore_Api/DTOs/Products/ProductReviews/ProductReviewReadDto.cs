namespace MedicalStore_Api.DTOs.Products.ProductReviews
{
    public class ProductReviewReadDto
    {
        public int Id { get; set; }

        public int ProductId { get; set; }

        // Lets the page know which review belongs to the signed-in user.
        public int UserId { get; set; }

        public string UserName { get; set; } = string.Empty;

        public int Rating { get; set; }

        public string? Comment { get; set; }

        public DateTime CreatedAtUtc { get; set; }
    }
}

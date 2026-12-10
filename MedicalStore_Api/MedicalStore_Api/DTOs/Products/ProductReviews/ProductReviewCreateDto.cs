using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Products.ProductReviews
{
    public class ProductReviewCreateDto
    {
        [Range(1, 5)]
        public int Rating { get; set; }

        [MaxLength(1500)]
        public string? Comment { get; set; }
    }
}

using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Products
{
    public class ProductCreateDto
    {
        [Required]
        [StringLength(150)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string SKU { get; set; } = string.Empty;

        public string? Barcode { get; set; }

        public string? Description { get; set; }

        [Range(0.01, 999999999)]
        public decimal Price { get; set; }

        public decimal? OldPrice { get; set; }

        public decimal? WholesalePrice { get; set; }

        [Range(1, 1000000)]
        public int WholesaleMinQuantity { get; set; } = 1;

        [Required]
        public string UnitOfMeasure { get; set; } = "Piece";

        public string? ImageUrl { get; set; }

        public string? Badge { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }

        public List<ProductSpecificationCreateDto> Specifications { get; set; } = new();
    }
}

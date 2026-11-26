namespace MedicalStore_Api.DTOs.Products
{
    public class ProductReadDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string SKU { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public decimal? OldPrice { get; set; }

        public string? ImageUrl { get; set; }

        public string? Description { get; set; }

        public string CategoryName { get; set; } = string.Empty;

        public List<ProductSpecificationDto> Specifications { get; set; } = new();
    }
}


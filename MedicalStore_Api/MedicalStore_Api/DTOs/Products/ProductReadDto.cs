namespace MedicalStore_Api.DTOs.Products
{
    public class ProductReadDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string SKU { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public decimal? OldPrice { get; set; }

        // Used by the wholesale checkout (the API checks them again on order).
        public decimal? WholesalePrice { get; set; }

        public int WholesaleMinQuantity { get; set; } = 1;

        public string? ImageUrl { get; set; }

        public string? Description { get; set; }

        public string CategoryName { get; set; } = string.Empty;
        // Units available right now: active, non-expired batches only.
        public int Stock { get; set; }

        // Average star rating (0 when there are no reviews) and number of reviews.
        public double Rating { get; set; }

        public int ReviewsCount { get; set; }

        public List<ProductSpecificationDto> Specifications { get; set; } = new();
    }
}


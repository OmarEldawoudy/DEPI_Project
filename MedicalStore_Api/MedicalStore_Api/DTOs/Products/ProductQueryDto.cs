namespace MedicalStore_Api.DTOs.Products
{
    // Query string of GET api/Products/search
    public class ProductQueryDto
    {
        public string? Search { get; set; }

        public int? CategoryId { get; set; }

        // default | low-high | high-low | name
        public string? Sort { get; set; }

        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 9;
    }
}

namespace MedicalStore_Api.DTOs.Categories
{
    public class CategoryReadDto
    {

        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string? Color { get; set; }

        public bool IsActive { get; set; }

        public int ProductsCount { get; set; }
    }
}

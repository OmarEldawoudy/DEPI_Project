using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Products
{
    public class ProductSpecificationCreateDto
    {
        [Required]
        public string Label { get; set; } = string.Empty;

        [Required]
        public string Value { get; set; } = string.Empty;
    }
}

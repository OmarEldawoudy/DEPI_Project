using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class ProductSpecification
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Label { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Value { get; set; } = string.Empty;
    // Foreign key to Product
    public int ProductId { get; set; }

    public Product Product { get; set; } = null!;
}

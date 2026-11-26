using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class Product
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string SKU { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    public decimal Price { get; set; }

    public decimal? OldPrice { get; set; }

    public decimal? WholesalePrice { get; set; }

    public int WholesaleMinQuantity { get; set; } = 1;

    [Required, MaxLength(30)]
    public string UnitOfMeasure { get; set; } = "Piece";

    [MaxLength(1000)]
    public string? ImageUrl { get; set; }

    [MaxLength(50)]
    public string? Badge { get; set; }

    public bool IsApproved { get; set; }

    public bool IsActive { get; set; } = true;

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAtUtc { get; set; }
    // Foreign key to Category
    public int CategoryId { get; set; }

    public Category Category { get; set; } = null!;

    public ICollection<ProductSpecification> Specifications { get; set; } = new List<ProductSpecification>();
    public ICollection<ProductReview> Reviews { get; set; } = new List<ProductReview>();
    public ICollection<ProductBatch> Batches { get; set; } = new List<ProductBatch>();
    public ICollection<CartItem> CartItems { get; set; }= new List<CartItem>();
    public ICollection<OrderItem> OrderItems { get; set; }= new List<OrderItem>();

}

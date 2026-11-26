using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    // Nullable to preserve order history if a product is later removed.
    public int? ProductId { get; set; }

    [Required, MaxLength(200)]
    public string ProductName { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string? ImageUrl { get; set; }

    [MaxLength(100)]
    public string? CategoryName { get; set; }

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public decimal TotalPrice { get; set; }

    public Order Order { get; set; } = null!;
    public Product? Product { get; set; }
    public ICollection<OrderItemBatch> BatchAllocations { get; set; } = new List<OrderItemBatch>();
 

}

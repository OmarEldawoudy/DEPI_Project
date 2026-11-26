using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class ProductReview
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public int ProductId { get; set; }

    // Valid range: 1 to 5 (also enforced by a database check constraint).
    public int Rating { get; set; }

    [MaxLength(1500)]
    public string? Comment { get; set; }

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAtUtc { get; set; }


    // Navigation properties with user
    public User User { get; set; } = null!;
    // Navigation properties with product
    public Product Product { get; set; } = null!;
}

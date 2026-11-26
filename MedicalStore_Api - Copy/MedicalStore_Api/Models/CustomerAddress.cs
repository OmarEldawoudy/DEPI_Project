using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class CustomerAddress
{
    public int Id { get; set; }

    public int UserId { get; set; }

    [Required, MaxLength(100)]
    public string City { get; set; } = string.Empty;
    public string? State { get; set; }
    public string? PostalCode { get; set; }

    [Required, MaxLength(300)]
    public string AddressLabel { get; set; } = string.Empty;
    public string? FullAddress { get; set; }

    [MaxLength(500)]
    public string? Notes { get; set; }

    public bool IsDefault { get; set; }
    public DateTime CreatedAtUtc { get; set; }
            = DateTime.UtcNow;

    // Navigation property with user
    public User User { get; set; } = null!;
}

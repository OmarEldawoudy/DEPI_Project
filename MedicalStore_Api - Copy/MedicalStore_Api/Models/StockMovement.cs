using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class StockMovement
{
    public int Id { get; set; }

    public int ProductBatchId { get; set; }

    public StockMovementType MovementType { get; set; }

    // Always store a positive quantity; MovementType determines its meaning.
    public int Quantity { get; set; }

    public decimal? UnitCost { get; set; }

    [MaxLength(100)]
    public string? ReferenceNumber { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }

    public DateTime MovementDateUtc { get; set; } = DateTime.UtcNow;

    public int? CreatedByUserId { get; set; }

    public ProductBatch ProductBatch { get; set; } = null!;
    public User? CreatedByUser { get; set; }
}

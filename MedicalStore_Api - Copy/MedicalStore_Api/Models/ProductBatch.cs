using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class ProductBatch
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public int? SupplierId { get; set; }

    [Required, MaxLength(100)]
    public string BatchNumber { get; set; } = string.Empty;

    public DateTime? ManufactureDate { get; set; }

    public DateTime? ExpiryDate { get; set; }

    public DateTime ReceivedDateUtc { get; set; } = DateTime.UtcNow;

    public int QuantityReceived { get; set; }

    public int QuantityAvailable { get; set; }

    public decimal PurchasePrice { get; set; }

    public bool IsActive { get; set; } = true;

    // SQL Server rowversion helps detect concurrent updates to this batch.
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();

    public Product Product { get; set; } = null!;
    public Supplier? Supplier { get; set; }
    public ICollection<StockMovement> StockMovements { get; set; } = new List<StockMovement>();
    public ICollection<OrderItemBatch> OrderItemBatches { get; set; } = new List<OrderItemBatch>();
}

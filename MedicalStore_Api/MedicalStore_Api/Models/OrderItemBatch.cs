namespace MedicalStore.Api.Models;

public class OrderItemBatch
{
    public int Id { get; set; }

    public int OrderItemId { get; set; }

    public int ProductBatchId { get; set; }

    public int Quantity { get; set; }

    // Purchase cost snapshot at the time this batch quantity was allocated.
    public decimal UnitCost { get; set; }

    public OrderItem OrderItem { get; set; } = null!;
    public ProductBatch ProductBatch { get; set; } = null!;
}

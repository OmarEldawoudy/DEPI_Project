namespace MedicalStore_Api.DTOs.Inventory
{
    public class ProductBatchReadDto
    {

        public int Id { get; set; }

        public string ProductName { get; set; } = string.Empty;

        public string? SupplierName { get; set; }

        public string BatchNumber { get; set; } = string.Empty;

        public DateTime? ManufactureDate { get; set; }

        public DateTime? ExpiryDate { get; set; }

        public DateTime ReceivedDate { get; set; }

        public int QuantityReceived { get; set; }

        public int QuantityAvailable { get; set; }

        public decimal PurchasePrice { get; set; }

        public bool IsActive { get; set; }
    }
}

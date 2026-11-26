namespace MedicalStore_Api.DTOs.Suppliers
{
    public class SupplierReadDto
    {

        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? ContactPerson { get; set; }

        public string Phone { get; set; } = string.Empty;

        public string? Email { get; set; }

        public string? Address { get; set; }

        public bool IsActive { get; set; }

        public DateTime CreatedAtUtc { get; set; }
    }
}

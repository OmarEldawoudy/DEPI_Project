namespace MedicalStore_Api.DTOs.Addresses
{
    public class AddressReadDto
    {
        public int Id { get; set; }

        public string AddressLabel { get; set; } = string.Empty;

        public string FullAddress { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string? State { get; set; }

        public string? PostalCode { get; set; }

        public bool IsDefault { get; set; }
    }
}

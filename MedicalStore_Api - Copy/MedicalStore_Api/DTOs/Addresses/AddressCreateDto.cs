using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Addresses
{
    public class AddressCreateDto
    {
        [Required]
        [StringLength(50)]
        public string AddressLabel { get; set; } = string.Empty;

        [Required]
        [StringLength(300)]
        public string FullAddress { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string City { get; set; } = string.Empty;

        public string? State { get; set; }

        public string? PostalCode { get; set; }

        public bool IsDefault { get; set; } = false;
    }
}

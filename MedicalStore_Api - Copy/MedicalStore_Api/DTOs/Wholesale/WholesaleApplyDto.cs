using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Wholesale
{
    public class WholesaleApplyDto
    {
        [Required]
        [StringLength(150)]
        public string BusinessName { get; set; } = string.Empty;

        [Required]
        [StringLength(300)]
        public string BusinessAddress { get; set; } = string.Empty;

        [StringLength(50)]
        public string? TaxNumber { get; set; }

    }
}

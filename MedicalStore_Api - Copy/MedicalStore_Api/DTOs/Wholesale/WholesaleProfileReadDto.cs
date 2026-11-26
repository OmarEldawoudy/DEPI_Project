using MedicalStore.Api.Enums;

namespace MedicalStore_Api.DTOs.Wholesale
{
    public class WholesaleProfileReadDto
    {
        public int Id { get; set; }

        public string BusinessName { get; set; } = string.Empty;

        public string BusinessAddress { get; set; } = string.Empty;

        public string? TaxNumber { get; set; }

        public WholesaleApprovalStatus ApprovalStatus { get; set; }

        public DateTime? ApprovedAtUtc { get; set; }
    }
}

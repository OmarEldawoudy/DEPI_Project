using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore_Api.DTOs.Wholesale
{
    public class WholesaleReviewDto
    {
        [Required]
        [EnumDataType(typeof(WholesaleApprovalStatus))]
        public WholesaleApprovalStatus ApprovalStatus { get; set; }
    }
}

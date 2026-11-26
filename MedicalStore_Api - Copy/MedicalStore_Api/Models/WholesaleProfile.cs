using MedicalStore.Api.Enums;
using System.ComponentModel.DataAnnotations;

namespace MedicalStore.Api.Models;

public class WholesaleProfile
{
    public int Id { get; set; }

    public int UserId { get; set; }

    [Required, MaxLength(200)]
    public string BusinessName { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? BusinessAddress { get; set; }

    [MaxLength(50)]
    public string? TaxNumber { get; set; }

    public DateTime? ApprovedAtUtc { get; set; }

    public int? ApprovedByUserId { get; set; }
    public WholesaleApprovalStatus ApprovalStatus { get; set; } = WholesaleApprovalStatus.Pending;

    public User User { get; set; } = null!;
    public User? ApprovedByUser { get; set; }
}

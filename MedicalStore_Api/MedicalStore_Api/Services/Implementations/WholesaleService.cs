using MedicalStore.Api.Enums;
using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Wholesale;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;


namespace MedicalStore_Api.Services.Implementations
{
    public class WholesaleService : IWholesaleService
    {
        private readonly AppDbContext _context;

        public WholesaleService(AppDbContext context)
        {
            _context = context;
        }

        // Get the current user's wholesale profile
        public async Task<WholesaleProfileReadDto?> GetMyProfileAsync(int userId)
        {
            var profile = await _context.WholesaleProfiles
                .Include(p => p.User)
                .Include(p => p.ApprovedByUser)
                .FirstOrDefaultAsync(p => p.UserId == userId);

            return profile == null ? null : MapToReadDto(profile);
        }

        // Apply for wholesale account
        public async Task<WholesaleProfileReadDto?> ApplyAsync(
            int userId,
            WholesaleApplyDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId && u.IsActive);

            if (user == null)
                return null;

            var existingProfile = await _context.WholesaleProfiles
                .FirstOrDefaultAsync(p => p.UserId == userId);

            if (existingProfile != null)
            {
                // Do not allow a second application while pending or approved
                if (existingProfile.ApprovalStatus != WholesaleApprovalStatus.Rejected)
                    return null;

                // Allow rejected users to apply again
                existingProfile.BusinessName = dto.BusinessName.Trim();
                existingProfile.BusinessAddress = dto.BusinessAddress.Trim();
                existingProfile.TaxNumber = dto.TaxNumber?.Trim();

                existingProfile.ApprovalStatus = WholesaleApprovalStatus.Pending;
                existingProfile.ApprovedAtUtc = null;
                existingProfile.ApprovedByUserId = null;
            }
            else
            {
                var profile = new WholesaleProfile
                {
                    UserId = userId,
                    BusinessName = dto.BusinessName.Trim(),
                    BusinessAddress = dto.BusinessAddress.Trim(),
                    TaxNumber = dto.TaxNumber?.Trim(),
                    ApprovalStatus = WholesaleApprovalStatus.Pending
                };

                _context.WholesaleProfiles.Add(profile);
                existingProfile = profile;
            }

            await _context.SaveChangesAsync();

            var savedProfile = await _context.WholesaleProfiles
                .Include(p => p.User)
                .Include(p => p.ApprovedByUser)
                .FirstAsync(p => p.Id == existingProfile.Id);

            return MapToReadDto(savedProfile);
        }

        // Admin: get all pending applications
        public async Task<List<WholesaleProfileReadDto>> GetPendingAsync()
        {
            var profiles = await _context.WholesaleProfiles
                .AsNoTracking()
                .Include(p => p.User)
                .Include(p => p.ApprovedByUser)
                .Where(p => p.ApprovalStatus == WholesaleApprovalStatus.Pending)
                .OrderBy(p => p.Id)
                .ToListAsync();

            return profiles.Select(MapToReadDto).ToList();
        }

        // Admin: approve or reject an application
        public async Task<bool> ReviewAsync(
            int profileId,
            int adminId,
            WholesaleReviewDto dto)
        {
            if (dto.ApprovalStatus != WholesaleApprovalStatus.Approved &&
                dto.ApprovalStatus != WholesaleApprovalStatus.Rejected)
            {
                return false;
            }

            var admin = await _context.Users
                .FirstOrDefaultAsync(u =>
                    u.Id == adminId &&
                    u.IsActive &&
                    u.Role == UserRole.Admin);

            if (admin == null)
                return false;

            var profile = await _context.WholesaleProfiles
                .FirstOrDefaultAsync(p => p.Id == profileId);

            if (profile == null)
                return false;

            // Only pending applications can be reviewed
            if (profile.ApprovalStatus != WholesaleApprovalStatus.Pending)
                return false;

            profile.ApprovalStatus = dto.ApprovalStatus;

            if (dto.ApprovalStatus == WholesaleApprovalStatus.Approved)
            {
                profile.ApprovedAtUtc = DateTime.UtcNow;
                profile.ApprovedByUserId = adminId;
            }
            else
            {
                profile.ApprovedAtUtc = null;
                profile.ApprovedByUserId = null;
            }

            await _context.SaveChangesAsync();

            return true;
        }

        // Map Model to DTO
        private static WholesaleProfileReadDto MapToReadDto(
            WholesaleProfile profile)
        {
            return new WholesaleProfileReadDto
            {
                Id = profile.Id,
                UserId = profile.UserId,
                UserName = profile.User?.FullName ?? string.Empty,
                Email = profile.User?.Email ?? string.Empty,
                BusinessName = profile.BusinessName,
                BusinessAddress = profile.BusinessAddress,
                TaxNumber = profile.TaxNumber,
                ApprovalStatus = profile.ApprovalStatus,
                ApprovedAtUtc = profile.ApprovedAtUtc,
                ApprovedByUserId = profile.ApprovedByUserId,
                ApprovedByUserName = profile.ApprovedByUser?.FullName
            };
        }
    }
}

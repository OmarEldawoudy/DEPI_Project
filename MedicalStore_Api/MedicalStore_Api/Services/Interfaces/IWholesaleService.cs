using MedicalStore_Api.DTOs.Wholesale;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IWholesaleService
    {
        Task<WholesaleProfileReadDto?> GetMyProfileAsync(int userId);

        Task<WholesaleProfileReadDto?> ApplyAsync(
            int userId,
            WholesaleApplyDto dto);

        Task<List<WholesaleProfileReadDto>> GetPendingAsync();

        Task<bool> ReviewAsync(
            int profileId,
            int adminId,
            WholesaleReviewDto dto);
    }
}

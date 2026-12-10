
using MedicalStore_Api.DTOs.Inventory;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IStockMovementService
    {
        Task<List<StockMovementReadDto>> GetAllAsync();

        Task<StockMovementReadDto?> GetByIdAsync(int id);

        Task<List<StockMovementReadDto>> GetByBatchIdAsync(int batchId);

        Task<StockMovementReadDto?> CreateAsync(
            StockMovementCreateDto dto,
            int? userId);

      

        Task<bool> ProcessReturnAsync(
     StockReturnCreateDto dto,
     int? userId);
    }
}


using MedicalStore_Api.DTOs.Orders;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface IOrderService
    {
        Task<List<OrderReadDto>> GetAllAsync();

        Task<List<OrderReadDto>> GetMyOrdersAsync(int userId);

        Task<OrderReadDto?> GetMyOrderByIdAsync(int orderId, int userId);

        Task<OrderReadDto?> CreateAsync(int userId, OrderCreateDto dto);

        Task<bool> UpdateStatusAsync(
            int orderId,
            OrderStatusUpdateDto dto);

        Task<bool> CancelAsync(int orderId, int adminUserId);
    }
}

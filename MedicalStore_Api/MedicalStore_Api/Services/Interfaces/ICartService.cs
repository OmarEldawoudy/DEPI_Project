using MedicalStore_Api.DTOs.Cart;

namespace MedicalStore_Api.Services.Interfaces
{
    public interface ICartService
    {
       
            Task<CartReadDto> GetCartAsync(int userId);

            Task<CartReadDto?> AddItemAsync(
                int userId,
                CartItemCreateDto dto);

            Task<bool> UpdateItemAsync(
                int userId,
                int itemId,
                CartItemUpdateDto dto);

            Task<bool> RemoveItemAsync(int userId, int itemId);

            Task<bool> ClearCartAsync(int userId);
        }
    }


using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Cart;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace MedicalStore_Api.Services.Implementations
{
    public class CartService: ICartService
    {
        private readonly AppDbContext _context;

        public CartService(AppDbContext context)
        {
            _context = context;
        }

        // Get the current user's cart
        public async Task<CartReadDto> GetCartAsync(int userId)
        {
            var cart = await _context.Carts
                .AsNoTracking()
                .Include(c => c.CartItems)
                    .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                return new CartReadDto
                {
                    Id = 0,
                    Items = new List<CartItemReadDto>(),
                    Subtotal = 0,
                    TotalItems = 0
                };
            }

            return MapToReadDto(cart);
        }

        // Add a product to the cart
        public async Task<CartReadDto?> AddItemAsync(
            int userId,
            CartItemCreateDto dto)
        {
            var userExists = await _context.Users
                .AnyAsync(u => u.Id == userId && u.IsActive);

            if (!userExists)
                return null;

            var product = await _context.Products
                .FirstOrDefaultAsync(p =>
                    p.Id == dto.ProductId &&
                    p.IsActive &&
                    p.IsApproved);

            if (product == null)
                return null;

            var cart = await _context.Carts
                .Include(c => c.CartItems)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
            {
                cart = new Cart
                {
                    UserId = userId,
                    CreatedAtUtc = DateTime.UtcNow
                };

                _context.Carts.Add(cart);
            }

            var existingItem = cart.CartItems
                .FirstOrDefault(i => i.ProductId == dto.ProductId);

            int newQuantity = dto.Quantity;

            if (existingItem != null)
            {
                newQuantity += existingItem.Quantity;
            }

            bool hasEnoughStock = await HasEnoughStockAsync(
                product.Id,
                newQuantity);

            if (!hasEnoughStock)
                return null;

            if (existingItem != null)
            {
                existingItem.Quantity = newQuantity;
            }
            else
            {
                var newItem = new CartItem
                {
                    Cart = cart,
                    ProductId = product.Id,
                    Quantity = dto.Quantity,
                    AddedAtUtc = DateTime.UtcNow
                };

                cart.CartItems.Add(newItem);
            }

            cart.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetCartAsync(userId);
        }

        // Update the quantity of a cart item
        public async Task<bool> UpdateItemAsync(
            int userId,
            int itemId,
            CartItemUpdateDto dto)
        {
            var item = await _context.CartItems
                .Include(i => i.Cart)
                .FirstOrDefaultAsync(i =>
                    i.Id == itemId &&
                    i.Cart.UserId == userId);

            if (item == null)
                return false;

            var product = await _context.Products
                .FirstOrDefaultAsync(p =>
                    p.Id == item.ProductId &&
                    p.IsActive &&
                    p.IsApproved);

            if (product == null)
                return false;

            bool hasEnoughStock = await HasEnoughStockAsync(
                item.ProductId,
                dto.Quantity);

            if (!hasEnoughStock)
                return false;

            item.Quantity = dto.Quantity;
            item.Cart.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return true;
        }

        // Remove one item from the cart
        public async Task<bool> RemoveItemAsync(int userId, int itemId)
        {
            var item = await _context.CartItems
                .Include(i => i.Cart)
                .FirstOrDefaultAsync(i =>
                    i.Id == itemId &&
                    i.Cart.UserId == userId);

            if (item == null)
                return false;

            item.Cart.UpdatedAtUtc = DateTime.UtcNow;

            _context.CartItems.Remove(item);

            await _context.SaveChangesAsync();

            return true;
        }

        // Clear all items from the current user's cart
        public async Task<bool> ClearCartAsync(int userId)
        {
            var cart = await _context.Carts
                .Include(c => c.CartItems)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return false;

            _context.CartItems.RemoveRange(cart.CartItems);

            cart.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return true;
        }

        // Check available stock in active, non-expired batches
        private async Task<bool> HasEnoughStockAsync(
            int productId,
            int requestedQuantity)
        {
            var today = DateTime.UtcNow.Date;

            int availableStock = await _context.ProductBatches
                .Where(b =>
                    b.ProductId == productId &&
                    b.IsActive &&
                    b.QuantityAvailable > 0 &&
                    (b.ExpiryDate == null || b.ExpiryDate.Value.Date >= today))
                .SumAsync(b => (int?)b.QuantityAvailable) ?? 0;

            return availableStock >= requestedQuantity;
        }

        // Map Cart Entity to CartReadDto
        private static CartReadDto MapToReadDto(Cart cart)
        {
            var items = cart.CartItems.Select(item =>
                new CartItemReadDto
                {
                    Id = item.Id,
                    ProductId = item.ProductId,
                    ProductName = item.Product.Name,
                    ImageUrl = item.Product.ImageUrl,
                    UnitPrice = item.Product.Price,
                    Quantity = item.Quantity,
                    TotalPrice = item.Product.Price * item.Quantity
                }).ToList();

            return new CartReadDto
            {
                Id = cart.Id,
                Items = items,
                Subtotal = items.Sum(i => i.TotalPrice),
                TotalItems = items.Sum(i => i.Quantity)
            };
        }
    }
}

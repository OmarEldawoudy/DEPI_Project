using MedicalStore.Api.Enums;
using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Orders;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace MedicalStore_Api.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;

        public OrderService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<OrderReadDto>> GetAllAsync()
        {
            var orders = await _context.Orders
                .AsNoTracking()
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.BatchAllocations)
                        .ThenInclude(b => b.ProductBatch)
                .OrderByDescending(o => o.OrderDateUtc)
                .ToListAsync();

            return orders.Select(MapToReadDto).ToList();
        }

        public async Task<List<OrderReadDto>> GetMyOrdersAsync(int userId)
        {
            var orders = await _context.Orders
                .AsNoTracking()
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.BatchAllocations)
                        .ThenInclude(b => b.ProductBatch)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDateUtc)
                .ToListAsync();

            return orders.Select(MapToReadDto).ToList();
        }

        public async Task<OrderReadDto?> GetMyOrderByIdAsync(
            int orderId,
            int userId)
        {
            var order = await _context.Orders
                .AsNoTracking()
                .Include(o => o.OrderItems)
                    .ThenInclude(i => i.BatchAllocations)
                        .ThenInclude(b => b.ProductBatch)
                .FirstOrDefaultAsync(o =>
                    o.Id == orderId && o.UserId == userId);

            return order == null ? null : MapToReadDto(order);
        }

        public async Task<OrderReadDto?> CreateAsync(
            int userId,
            OrderCreateDto dto)
        {
            if (!Enum.IsDefined(typeof(OrderType), dto.OrderType) ||
                !Enum.IsDefined(typeof(PaymentMethod), dto.PaymentMethod) ||
                dto.Items == null ||
                dto.Items.Count == 0)
                return null;

            if (dto.Items.Any(i => i.ProductId <= 0 || i.Quantity <= 0))
                return null;

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var user = await _context.Users
                    .FirstOrDefaultAsync(u =>
                        u.Id == userId && u.IsActive);

                if (user == null)
                    return null;

                // Aggregate duplicate product IDs to avoid
                // checking each line independently.
                var requestedItems = dto.Items
                    .GroupBy(i => i.ProductId)
                    .Select(g => new
                    {
                        ProductId = g.Key,
                        Quantity = g.Sum(x => x.Quantity)
                    })
                    .ToList();

                if (requestedItems.Any(i => i.Quantity > 100000))
                    return null;

                WholesaleProfile? wholesaleProfile = null;

                if (dto.OrderType == OrderType.Wholesale)
                {
                    wholesaleProfile = await _context.WholesaleProfiles
                        .FirstOrDefaultAsync(w =>
                            w.UserId == userId &&
                            w.ApprovalStatus == WholesaleApprovalStatus.Approved);

                    if (wholesaleProfile == null)
                        return null;
                }

                var order = new Order
                {
                    OrderNumber =
                        $"ORD-{DateTime.UtcNow:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}",

                    UserId = userId,
                    CustomerName = dto.CustomerName,
                    Email = dto.Email,
                    Phone = dto.Phone,
                    City = dto.City,
                    ShippingAddress = dto.ShippingAddress,
                    Notes = dto.Notes,
                    OrderType = dto.OrderType,
                    OrderDateUtc = DateTime.UtcNow,
                    PaymentMethod = dto.PaymentMethod,
                    PaymentStatus = PaymentStatus.Pending,
                    Status = OrderStatus.Pending,
                    ShippingCost = 0
                };

                decimal subtotal = 0;

                foreach (var requested in requestedItems)
                {
                    var product = await _context.Products
                        .Include(p => p.Category)
                        .FirstOrDefaultAsync(p =>
                            p.Id == requested.ProductId &&
                            p.IsActive &&
                            p.IsApproved);

                    if (product == null)
                        return null;

                    decimal unitPrice;

                    if (dto.OrderType == OrderType.Wholesale)
                    {
                        if (requested.Quantity < product.WholesaleMinQuantity ||
                            !product.WholesalePrice.HasValue ||
                            product.WholesalePrice.Value <= 0)
                            return null;

                        unitPrice = product.WholesalePrice.Value;
                    }
                    else
                    {
                        unitPrice = product.Price;
                    }

                    if (unitPrice <= 0)
                        return null;

                    var orderItem = new OrderItem
                    {
                        ProductId = product.Id,
                        ProductName = product.Name,
                        ImageUrl = product.ImageUrl,
                        CategoryName = product.Category?.Name,
                        Quantity = requested.Quantity,
                        UnitPrice = unitPrice,
                        TotalPrice = unitPrice * requested.Quantity
                    };

                    order.OrderItems.Add(orderItem);

                    subtotal += orderItem.TotalPrice;

                    int remainingQuantity = requested.Quantity;

                    // FEFO: earliest expiry date first.
                    // Batches without expiry dates come last.
                    var today = DateTime.UtcNow.Date;

                    var batches = await _context.ProductBatches
                        .Where(b =>
                            b.ProductId == product.Id &&
                            b.IsActive &&
                            b.QuantityAvailable > 0 &&
                            (b.ExpiryDate == null ||
                             b.ExpiryDate.Value.Date >= today))
                        .OrderBy(b => b.ExpiryDate == null)
                        .ThenBy(b => b.ExpiryDate)
                        .ThenBy(b => b.ReceivedDateUtc)
                        .ToListAsync();

                    int totalAvailable = batches.Sum(
                        b => b.QuantityAvailable);

                    if (totalAvailable < remainingQuantity)
                        return null;

                    foreach (var batch in batches)
                    {
                        if (remainingQuantity == 0)
                            break;

                        int allocatedQuantity = Math.Min(
                            batch.QuantityAvailable,
                            remainingQuantity);

                        batch.QuantityAvailable -= allocatedQuantity;

                        orderItem.BatchAllocations.Add(
                            new OrderItemBatch
                            {
                                ProductBatch = batch,
                                Quantity = allocatedQuantity,
                                UnitCost = batch.PurchasePrice
                            });

                        _context.StockMovements.Add(
                            new StockMovement
                            {
                                ProductBatch = batch,
                                MovementType = StockMovementType.Sale,
                                Quantity = allocatedQuantity,
                                IsIncrease = null,
                                UnitCost = batch.PurchasePrice,
                                ReferenceNumber = order.OrderNumber,
                                Notes = "Stock deducted for customer order.",
                                MovementDateUtc = DateTime.UtcNow,
                                CreatedByUserId = userId
                            });

                        remainingQuantity -= allocatedQuantity;
                    }
                }

                // Shipping is decided here, never taken from the client: 2,000 EGP
                // or more ships free, anything below pays a flat 50 EGP. It is the
                // same rule the cart shows, so the saved total matches the total
                // the customer saw at checkout.
                const decimal freeShippingLimit = 2000m;
                const decimal shippingFee = 50m;

                order.Subtotal = subtotal;
                order.ShippingCost = subtotal >= freeShippingLimit ? 0m : shippingFee;
                order.Total = subtotal + order.ShippingCost;

                _context.Orders.Add(order);

                // Clear the user's cart after successful order creation.
                var cart = await _context.Carts
                    .Include(c => c.CartItems)
                    .FirstOrDefaultAsync(c => c.UserId == userId);

                if (cart != null)
                {
                    _context.CartItems.RemoveRange(cart.CartItems);
                    cart.UpdatedAtUtc = DateTime.UtcNow;
                }

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return await GetMyOrderByIdAsync(order.Id, userId);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        public async Task<bool> UpdateStatusAsync(
            int orderId,
            OrderStatusUpdateDto dto)
        {
            if (!Enum.IsDefined(typeof(OrderStatus), dto.Status))
                return false;

            // Cancellation has its own dedicated endpoint.
            if (dto.Status == OrderStatus.Cancelled)
                return false;

            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.Id == orderId);

            if (order == null)
                return false;

            bool validTransition =
                (order.Status == OrderStatus.Pending &&
                    dto.Status == OrderStatus.Processing)
                ||
                (order.Status == OrderStatus.Processing &&
                    dto.Status == OrderStatus.Completed)
                ||
                (order.Status == OrderStatus.Completed &&
                    dto.Status == OrderStatus.Delivered);

            if (!validTransition)
                return false;

            order.Status = dto.Status;

            await _context.SaveChangesAsync();

            return true;
        }


        /*  public async Task<bool> UpdateStatusAsync(
              int orderId,
              OrderStatusUpdateDto dto)
          {
              if (!Enum.IsDefined(typeof(OrderStatus), dto.Status))
                  return false;

              await using var transaction =
                  await _context.Database.BeginTransactionAsync(
                      IsolationLevel.Serializable);

              try
              {
                  var order = await _context.Orders
                      .Include(o => o.OrderItems)
                          .ThenInclude(i => i.BatchAllocations)
                              .ThenInclude(b => b.ProductBatch)
                      .FirstOrDefaultAsync(o => o.Id == orderId);

                  if (order == null)
                      return false;

                  if (order.Status == dto.Status)
                      return true;

                  // Allowed transitions based on the project's enum.
                  bool validTransition =
                      (order.Status == OrderStatus.Pending &&
                          (dto.Status == OrderStatus.Completed ||
                           dto.Status == OrderStatus.Cancelled))
                      ||
                      (order.Status == OrderStatus.Completed &&
                          dto.Status == OrderStatus.Delivered);

                  if (!validTransition)
                      return false;

                  // Restore stock if a pending order is cancelled.
                  if (dto.Status == OrderStatus.Cancelled)
                  {
                      foreach (var item in order.OrderItems)
                      {
                          foreach (var allocation in item.BatchAllocations)
                          {
                              var batch = allocation.ProductBatch;

                              batch.QuantityAvailable += allocation.Quantity;

                              _context.StockMovements.Add(
                                  new StockMovement
                                  {
                                      ProductBatchId = batch.Id,
                                      MovementType = StockMovementType.Return,
                                      Quantity = allocation.Quantity,
                                      IsIncrease = null,
                                      UnitCost = allocation.UnitCost,
                                      ReferenceNumber = order.OrderNumber,
                                      Notes = "Stock restored after order cancellation.",
                                      MovementDateUtc = DateTime.UtcNow,
                                      CreatedByUserId = null
                                  });
                          }
                      }
                  }

                  order.Status = dto.Status;

                  await _context.SaveChangesAsync();
                  await transaction.CommitAsync();

                  return true;
              }
              catch
              {
                  await transaction.RollbackAsync();
                  throw;
              }
          }
          */

        public async Task<bool> CancelAsync(
            int orderId,
            int adminUserId)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var adminExists = await _context.Users
                    .AnyAsync(u => u.Id == adminUserId &&
                                   u.IsActive);

                if (!adminExists)
                    return false;

                var order = await _context.Orders
                    .Include(o => o.OrderItems)
                        .ThenInclude(i => i.BatchAllocations)
                            .ThenInclude(a => a.ProductBatch)
                    .FirstOrDefaultAsync(o => o.Id == orderId);

                if (order == null)
                    return false;

                // Only pending and processing orders can be cancelled.
                if (order.Status != OrderStatus.Pending &&
                    order.Status != OrderStatus.Processing)
                {
                    return false;
                }

                foreach (var item in order.OrderItems)
                {
                    foreach (var allocation in item.BatchAllocations)
                    {
                        var batch = allocation.ProductBatch;

                        batch.QuantityAvailable = checked(
                            batch.QuantityAvailable + allocation.Quantity);

                        _context.StockMovements.Add(
                            new StockMovement
                            {
                                ProductBatchId = batch.Id,
                                OrderItemBatchId = allocation.Id,
                                MovementType = StockMovementType.Return,
                                Quantity = allocation.Quantity,
                                IsIncrease = null,
                                UnitCost = allocation.UnitCost,
                                ReferenceNumber = order.OrderNumber,
                                Notes = "Stock restored after order cancellation.",
                                MovementDateUtc = DateTime.UtcNow,
                                CreatedByUserId = adminUserId
                            });
                    }
                }

                order.Status = OrderStatus.Cancelled;

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                return true;
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        private static OrderReadDto MapToReadDto(Order order)
        {
            return new OrderReadDto
            {
                Id = order.Id,
                OrderNumber = order.OrderNumber,
                CustomerName = order.CustomerName,
                Email = order.Email,
                Phone = order.Phone,
                City = order.City,
                ShippingAddress = order.ShippingAddress,
                Notes = order.Notes,
                OrderType = order.OrderType,
                OrderDateUtc = order.OrderDateUtc,
                Subtotal = order.Subtotal,
                ShippingCost = order.ShippingCost,
                Total = order.Total,
                PaymentMethod = order.PaymentMethod,
                PaymentStatus = order.PaymentStatus,
                Status = order.Status,

                OrderItems = order.OrderItems.Select(item =>
                    new OrderItemReadDto
                    {
                        Id = item.Id,
                        ProductId = item.ProductId,
                        ProductName = item.ProductName,
                        ImageUrl = item.ImageUrl,
                        CategoryName = item.CategoryName,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        TotalPrice = item.TotalPrice,

                        Batches = item.BatchAllocations.Select(batch =>
                            new OrderItemBatchReadDto
                            {
                                ProductBatchId = batch.ProductBatchId,
                                BatchNumber = batch.ProductBatch.BatchNumber,
                                Quantity = batch.Quantity,
                                UnitCost = batch.UnitCost
                            }).ToList()
                    }).ToList()
            };
        }
    }
}

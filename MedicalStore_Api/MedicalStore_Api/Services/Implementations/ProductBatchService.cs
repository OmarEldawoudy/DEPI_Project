using System.Data;
using MedicalStore.Api.Enums;
using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Inventory;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace MedicalStore_Api.Services.Implementations
{
    public class ProductBatchService : IProductBatchService
    {
        private readonly AppDbContext _context;

        public ProductBatchService(AppDbContext context)
        {
            _context = context;
        }

        // GET: Get all batches
        public async Task<List<ProductBatchReadDto>> GetAllAsync()
        {
            var batches = await _context.ProductBatches
                .AsNoTracking()
                .Include(b => b.Product)
                .Include(b => b.Supplier)
                .OrderBy(b => b.ExpiryDate)
                .ToListAsync();

            return batches.Select(MapToReadDto).ToList();
        }

        // GET: Get batch by ID
        public async Task<ProductBatchReadDto?> GetByIdAsync(int id)
        {
            var batch = await _context.ProductBatches
                .AsNoTracking()
                .Include(b => b.Product)
                .Include(b => b.Supplier)
                .FirstOrDefaultAsync(b => b.Id == id);

            return batch == null ? null : MapToReadDto(batch);
        }

        // GET: Get batches for a specific product
        public async Task<List<ProductBatchReadDto>> GetByProductIdAsync(int productId)
        {
            var batches = await _context.ProductBatches
                .AsNoTracking()
                .Include(b => b.Product)
                .Include(b => b.Supplier)
                .Where(b => b.ProductId == productId)
                .OrderBy(b => b.ExpiryDate)
                .ToListAsync();

            return batches.Select(MapToReadDto).ToList();
        }

        // POST: Create batch and record initial StockIn movement
        public async Task<(ProductBatchReadDto? Result, string? Error)> CreateAsync(
            ProductBatchCreateDto dto,
            int userId)
        {
            if (dto.QuantityReceived <= 0)
                return (null, "Quantity received must be greater than zero.");

            if (dto.PurchasePrice < 0)
                return (null, "Purchase price cannot be negative.");

            if (string.IsNullOrWhiteSpace(dto.BatchNumber))
                return (null, "Batch number is required.");

            if (dto.BatchNumber.Trim().Length > 100)
                return (null, "Batch number cannot be longer than 100 characters.");

            if (dto.ManufactureDate.HasValue &&
                dto.ExpiryDate.HasValue &&
                dto.ExpiryDate.Value.Date < dto.ManufactureDate.Value.Date)
            {
                return (null,
                    "Expiry date cannot be before the manufacture date.");
            }

            var userExists = await _context.Users
                .AnyAsync(u => u.Id == userId && u.IsActive);

            if (!userExists)
                return (null,
                    "Your account was not found or is inactive. Sign in again.");

            var productExists = await _context.Products
                .AnyAsync(p => p.Id == dto.ProductId && p.IsActive);

            if (!productExists)
                return (null,
                    $"Product #{dto.ProductId} was not found or is inactive.");

            if (dto.SupplierId.HasValue)
            {
                var supplierExists = await _context.Suppliers
                    .AnyAsync(s => s.Id == dto.SupplierId.Value && s.IsActive);

                if (!supplierExists)
                    return (null,
                        $"Supplier #{dto.SupplierId.Value} was not found or is inactive.");
            }

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var batchNumber = dto.BatchNumber.Trim();

            var batchNumberExists = await _context.ProductBatches
                .AnyAsync(b =>
                    b.ProductId == dto.ProductId &&
                    b.BatchNumber == batchNumber);

            if (batchNumberExists)
                return (null,
                    $"Batch number {batchNumber} already exists for this product. Use a different batch number.");

            var batch = new ProductBatch
            {
                ProductId = dto.ProductId,
                SupplierId = dto.SupplierId,
                BatchNumber = batchNumber,
                ManufactureDate = dto.ManufactureDate,
                ExpiryDate = dto.ExpiryDate,
                ReceivedDateUtc = DateTime.UtcNow,
                QuantityReceived = dto.QuantityReceived,
                QuantityAvailable = dto.QuantityReceived,
                PurchasePrice = dto.PurchasePrice,
                IsActive = true
            };

            _context.ProductBatches.Add(batch);

            // Save batch first to generate its ID.
            await _context.SaveChangesAsync();

            // Record the initial stock movement.
            // Do NOT increase QuantityAvailable here again.
            var movement = new StockMovement
            {
                ProductBatchId = batch.Id,
                MovementType = StockMovementType.StockIn,
                Quantity = dto.QuantityReceived,
                UnitCost = dto.PurchasePrice,
                ReferenceNumber = batch.BatchNumber,
                Notes = "Initial stock received with batch creation.",
                MovementDateUtc = DateTime.UtcNow,
                CreatedByUserId = userId,
                IsIncrease = null
            };

            _context.StockMovements.Add(movement);

            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            await _context.Entry(batch)
                .Reference(b => b.Product)
                .LoadAsync();

            if (batch.SupplierId.HasValue)
            {
                await _context.Entry(batch)
                    .Reference(b => b.Supplier)
                    .LoadAsync();
            }

            return (MapToReadDto(batch), null);
        }

        // PUT: Update batch details
        public async Task<bool> UpdateAsync(
            int id,
            ProductBatchUpdateDto dto)
        {
            var batch = await _context.ProductBatches
                .FirstOrDefaultAsync(b => b.Id == id);

            if (batch == null)
                return false;

            var batchNumber = dto.BatchNumber?.Trim();

            if (string.IsNullOrWhiteSpace(batchNumber) ||
                batchNumber.Length > 100)
            {
                return false;
            }

            // Validate the NEW manufacture and expiry dates.
            if (dto.ManufactureDate.HasValue &&
                dto.ExpiryDate.HasValue &&
                dto.ExpiryDate.Value.Date < dto.ManufactureDate.Value.Date)
            {
                return false;
            }

            var duplicateBatchNumber = await _context.ProductBatches
                .AnyAsync(b =>
                    b.Id != id &&
                    b.ProductId == batch.ProductId &&
                    b.BatchNumber == batchNumber);

            if (duplicateBatchNumber)
                return false;

            // Do not deactivate a batch while it still has available stock.
            if (!dto.IsActive && batch.QuantityAvailable > 0)
                return false;

            batch.BatchNumber = batchNumber;
            batch.ManufactureDate = dto.ManufactureDate;
            batch.ExpiryDate = dto.ExpiryDate;
            batch.IsActive = dto.IsActive;

            try
            {
                await _context.SaveChangesAsync();
                return true;
            }
            catch (DbUpdateConcurrencyException)
            {
                return false;
            }
        }

        // Mapping Entity to DTO
        private static ProductBatchReadDto MapToReadDto(ProductBatch batch)
        {
            return new ProductBatchReadDto
            {
                Id = batch.Id,
                ProductName = batch.Product?.Name ?? "",
                SupplierName = batch.Supplier?.Name,
                BatchNumber = batch.BatchNumber,
                ManufactureDate = batch.ManufactureDate,
                ExpiryDate = batch.ExpiryDate,
                ReceivedDate = batch.ReceivedDateUtc,
                QuantityReceived = batch.QuantityReceived,
                QuantityAvailable = batch.QuantityAvailable,
                PurchasePrice = batch.PurchasePrice,
                IsActive = batch.IsActive
            };
        }
        // Expired batches plus the ones expiring within 'days' days.
        // Only batches that still hold stock are worth an alert.
        public async Task<List<ProductBatchReadDto>> GetExpiringAsync(int days)
        {
            if (days < 0) days = 0;

            DateTime limit = DateTime.UtcNow.Date.AddDays(days);

            var batches = await GetAllAsync();

            return batches
                .Where(b =>
                    b.IsActive &&
                    b.QuantityAvailable > 0 &&
                    b.ExpiryDate.HasValue &&
                    b.ExpiryDate.Value.Date <= limit)
                .OrderBy(b => b.ExpiryDate)
                .ToList();
        }
    }
}

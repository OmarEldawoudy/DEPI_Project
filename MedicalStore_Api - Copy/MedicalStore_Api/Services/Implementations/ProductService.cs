using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Products;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace MedicalStore_Api.Services.Implementations
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;

        public ProductService(AppDbContext context)
        {
            _context = context;
        }

        // 1. Get All Products
        public async Task<List<ProductReadDto>> GetAllAsync()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Specifications)
                .Where(p => p.IsActive && p.IsApproved)
                .ToListAsync();

            return products.Select(p => MapToReadDto(p)).ToList();
        }

        // 2. Get Product By Id
        public async Task<ProductReadDto?> GetByIdAsync(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .Include(p => p.Specifications)
                .FirstOrDefaultAsync(p =>
                    p.Id == id &&
                    p.IsActive &&
                    p.IsApproved);

            if (product == null)
                return null;

            return MapToReadDto(product);
        }

        // 3. Create Product
        public async Task<ProductReadDto?> CreateAsync(ProductCreateDto dto)
        {
            // Check Category
            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == dto.CategoryId && c.IsActive);

            if (!categoryExists)
                return null;

            // Check SKU
            var skuExists = await _context.Products
                .AnyAsync(p => p.SKU == dto.SKU);

            if (skuExists)
                return null;

            var product = new Product
            {
                Name = dto.Name,
                SKU = dto.SKU,

                Description = dto.Description,
                Price = dto.Price,
                OldPrice = dto.OldPrice,
                WholesalePrice = dto.WholesalePrice,
                WholesaleMinQuantity = dto.WholesaleMinQuantity,
                UnitOfMeasure = dto.UnitOfMeasure,
                ImageUrl = dto.ImageUrl,
                Badge = dto.Badge,
                CategoryId = dto.CategoryId,

                // Backend controls these values
                IsApproved = false,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow,

                Specifications = dto.Specifications
                    .Select(s => new ProductSpecification
                    {
                        Label = s.Label,
                        Value = s.Value
                    })
                    .ToList()
            };

            _context.Products.Add(product);

            await _context.SaveChangesAsync();

            // Load Category for the response
            await _context.Entry(product)
                .Reference(p => p.Category)
                .LoadAsync();

            return MapToReadDto(product);
        }

        // 4. Update Product
        public async Task<bool> UpdateAsync(int id, ProductUpdateDto dto)
        {
            var product = await _context.Products
                .Include(p => p.Specifications)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return false;

            // Check Category
            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == dto.CategoryId && c.IsActive);

            if (!categoryExists)
                return false;

            // Check duplicate SKU
            var skuExists = await _context.Products
                .AnyAsync(p => p.SKU == dto.SKU && p.Id != id);

            if (skuExists)
                return false;

            product.Name = dto.Name;
            product.SKU = dto.SKU;

            product.Description = dto.Description;
            product.Price = dto.Price;
            product.OldPrice = dto.OldPrice;
            product.WholesalePrice = dto.WholesalePrice;
            product.WholesaleMinQuantity = dto.WholesaleMinQuantity;
            product.UnitOfMeasure = dto.UnitOfMeasure;
            product.ImageUrl = dto.ImageUrl;
            product.Badge = dto.Badge;
            product.CategoryId = dto.CategoryId;
            product.UpdatedAtUtc = DateTime.UtcNow;

            // Replace old specifications
            _context.ProductSpecifications.RemoveRange(
                product.Specifications);

            product.Specifications = dto.Specifications
                .Select(s => new ProductSpecification
                {
                    ProductId = product.Id,
                    Label = s.Label,
                    Value = s.Value
                })
                .ToList();

            await _context.SaveChangesAsync();

            return true;
        }

        // 5. Delete Product
        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return false;

            // Soft Delete
            product.IsActive = false;
            product.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return true;
        }

        // Helper Method: Entity -> DTO
        private static ProductReadDto MapToReadDto(Product product)
        {
            return new ProductReadDto
            {
                Id = product.Id,
                Name = product.Name,
                SKU = product.SKU,
                Price = product.Price,
                OldPrice = product.OldPrice,
                ImageUrl = product.ImageUrl,
                Description = product.Description,

                CategoryName = product.Category?.Name ?? "",

                Specifications = product.Specifications
                    .Select(s => new ProductSpecificationDto
                    {
                        Label = s.Label,
                        Value = s.Value
                    })
                    .ToList()
            };
        }

        public async Task<List<ProductReadDto>> GetPendingAsync()
        {
            var products = await _context.Products
                .Where(p => p.IsActive && !p.IsApproved)
                .Include(p => p.Category)
                .Include(p => p.Specifications)
                .ToListAsync();

            return products.Select(p => new ProductReadDto
            {
                Id = p.Id,
                Name = p.Name,
                SKU = p.SKU,
                Price = p.Price,
                OldPrice = p.OldPrice,
                ImageUrl = p.ImageUrl,
                Description = p.Description,
                CategoryName = p.Category.Name,
                Specifications = p.Specifications.Select(s =>
                    new ProductSpecificationDto
                    {
                        Label = s.Label,
                        Value = s.Value
                    }).ToList()
            }).ToList();
        }

        public async Task<bool> ApproveAsync(int id)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

            if (product == null)
                return false;

            product.IsApproved = true;
            product.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return true;
        }
    }
}
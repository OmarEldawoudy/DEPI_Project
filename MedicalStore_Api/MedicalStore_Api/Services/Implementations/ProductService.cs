using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Common;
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

            var ids = products.Select(p => p.Id).ToList();
            var stock = await GetStockAsync(ids);
            var reviews = await GetReviewStatsAsync(ids);

            return products
                .Select(p => MapToReadDto(p, StockOf(stock, p.Id), reviews))
                .ToList();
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

            var stock = await GetStockAsync(new List<int> { product.Id });

            var reviews = await GetReviewStatsAsync(new List<int> { product.Id });

            return MapToReadDto(product, StockOf(stock, product.Id), reviews);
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

            // A brand new product has no batches yet.
            return MapToReadDto(product, 0);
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

        // Server-side search, sort and paging.
        // The database filters and pages, so the page only receives the
        // products it shows.
        public async Task<PagedResultDto<ProductReadDto>> SearchAsync(
            ProductQueryDto query)
        {
            int page = query.Page < 1 ? 1 : query.Page;
            int pageSize = query.PageSize < 1 ? 9 : query.PageSize;
            if (pageSize > 60) pageSize = 60;

            var products = _context.Products
                .Include(p => p.Category)
                .Include(p => p.Specifications)
                .Where(p => p.IsActive && p.IsApproved);

            if (!string.IsNullOrWhiteSpace(query.Search))
            {
                string term = query.Search.Trim();

                products = products.Where(p =>
                    p.Name.Contains(term) ||
                    p.SKU.Contains(term) ||
                    (p.Description != null && p.Description.Contains(term)) ||
                    p.Category.Name.Contains(term));
            }

            if (query.CategoryId.HasValue && query.CategoryId.Value > 0)
            {
                products = products.Where(p =>
                    p.CategoryId == query.CategoryId.Value);
            }

            products = query.Sort switch
            {
                "low-high" => products.OrderBy(p => p.Price),
                "high-low" => products.OrderByDescending(p => p.Price),
                "name" => products.OrderBy(p => p.Name),
                _ => products.OrderByDescending(p => p.Id)
            };

            int total = await products.CountAsync();

            var pageItems = await products
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var ids = pageItems.Select(p => p.Id).ToList();
            var stock = await GetStockAsync(ids);
            var reviews = await GetReviewStatsAsync(ids);

            return new PagedResultDto<ProductReadDto>
            {
                Items = pageItems
                    .Select(p => MapToReadDto(p, StockOf(stock, p.Id), reviews))
                    .ToList(),
                Total = total,
                Page = page,
                PageSize = pageSize,
                TotalPages = (int)Math.Ceiling(total / (double)pageSize)
            };
        }

        // Called by the image upload endpoint after the file is on disk.
        public async Task<string?> SetImageAsync(int id, string imageUrl)
        {
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return null;

            product.ImageUrl = imageUrl;
            product.UpdatedAtUtc = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return product.ImageUrl;
        }

        // Helper Method: Entity -> DTO
        private static ProductReadDto MapToReadDto(
            Product product,
            int stock,
            Dictionary<int, (double Rating, int Count)>? reviews = null)
        {
            (double Rating, int Count) reviewStats = (0.0, 0);
            if (reviews != null)
                reviews.TryGetValue(product.Id, out reviewStats);

            return new ProductReadDto
            {
                Stock = stock,
                Rating = reviewStats.Rating,
                ReviewsCount = reviewStats.Count,
                Id = product.Id,
                Name = product.Name,
                SKU = product.SKU,
                Price = product.Price,
                OldPrice = product.OldPrice,
                WholesalePrice = product.WholesalePrice,
                WholesaleMinQuantity = product.WholesaleMinQuantity,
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

            var stock = await GetStockAsync(
                products.Select(p => p.Id).ToList());

            return products.Select(p => new ProductReadDto
            {
                Stock = StockOf(stock, p.Id),
                Id = p.Id,
                Name = p.Name,
                SKU = p.SKU,
                Price = p.Price,
                OldPrice = p.OldPrice,
                WholesalePrice = p.WholesalePrice,
                WholesaleMinQuantity = p.WholesaleMinQuantity,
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

        // Average rating and review count per product, from the same
        // ProductReviews table the reviews list uses.
        private async Task<Dictionary<int, (double Rating, int Count)>>
            GetReviewStatsAsync(List<int> productIds)
        {
            if (productIds.Count == 0)
                return new Dictionary<int, (double Rating, int Count)>();

            var rows = await _context.ProductReviews
                .Where(r => productIds.Contains(r.ProductId))
                .GroupBy(r => r.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Average = g.Average(r => (double)r.Rating),
                    Count = g.Count()
                })
                .ToListAsync();

            return rows.ToDictionary(
                x => x.ProductId,
                x => (Math.Round(x.Average, 1), x.Count));
        }

        // Stock = units in active, non-expired batches.
        // Same rule OrderService uses when it allocates stock.
        private async Task<Dictionary<int, int>> GetStockAsync(
            List<int> productIds)
        {
            if (productIds.Count == 0)
                return new Dictionary<int, int>();

            var today = DateTime.UtcNow.Date;

            return await _context.ProductBatches
                .Where(b =>
                    productIds.Contains(b.ProductId) &&
                    b.IsActive &&
                    (b.ExpiryDate == null ||
                     b.ExpiryDate.Value.Date >= today))
                .GroupBy(b => b.ProductId)
                .Select(g => new
                {
                    ProductId = g.Key,
                    Stock = g.Sum(b => b.QuantityAvailable)
                })
                .ToDictionaryAsync(x => x.ProductId, x => x.Stock);
        }

        private static int StockOf(
            Dictionary<int, int> stock,
            int productId)
        {
            return stock.TryGetValue(productId, out var value)
                ? value
                : 0;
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

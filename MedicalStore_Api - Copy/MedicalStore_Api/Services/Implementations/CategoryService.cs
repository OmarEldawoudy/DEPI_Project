using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Categories;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace MedicalStore.Api.Services.Implementations
{
    public class CategoryService : ICategoryService
    {
        private readonly AppDbContext _context;

        public CategoryService(AppDbContext context)
        {
            _context = context;
        }

        // GET: All Categories
        public async Task<List<CategoryReadDto>> GetAllAsync()
        {
            var categories = await _context.Categories
                .Select(c => new CategoryReadDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    Color = c.Color,
                    IsActive = c.IsActive,
                    ProductsCount = c.Products.Count(p => p.IsActive)
                })
                .ToListAsync();

            return categories;
        }

        // GET: Category By ID
        public async Task<CategoryReadDto?> GetByIdAsync(int id)
        {
            var category = await _context.Categories
                .Where(c => c.Id == id)
                .Select(c => new CategoryReadDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    Color = c.Color,
                    IsActive = c.IsActive,
                    ProductsCount = c.Products.Count(p => p.IsActive)
                })
                .FirstOrDefaultAsync();

            return category;
        }

        // POST: Create Category
        public async Task<CategoryReadDto?> CreateAsync(CategoryCreateDto dto)
        {
            var nameExists = await _context.Categories
                .AnyAsync(c => c.Name == dto.Name);

            if (nameExists)
                return null;

            var category = new Category
            {
                Name = dto.Name,
                Description = dto.Description,
                Color = dto.Color,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };

            _context.Categories.Add(category);

            await _context.SaveChangesAsync();

            return new CategoryReadDto
            {
                Id = category.Id,
                Name = category.Name,
                Description = category.Description,
                Color = category.Color,
                IsActive = category.IsActive,
                ProductsCount = 0
            };
        }

        // PUT: Update Category
        public async Task<bool> UpdateAsync(int id, CategoryUpdateDto dto)
        {
            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
                return false;

            var nameExists = await _context.Categories
                .AnyAsync(c => c.Name == dto.Name && c.Id != id);

            if (nameExists)
                return false;

            category.Name = dto.Name;
            category.Description = dto.Description;
            category.Color = dto.Color;
            category.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return true;
        }

        // DELETE: Soft Delete Category
        public async Task<bool> DeleteAsync(int id)
        {
            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == id);

            if (category == null)
                return false;

            category.IsActive = false;

            await _context.SaveChangesAsync();

            return true;
        }


    }
}
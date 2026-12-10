using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Suppliers;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;


namespace MedicalStore_Api.Services.Implementations
{
    public class SupplierService : ISupplierService
    {
        private readonly AppDbContext _context;

        public SupplierService(AppDbContext context)
        {
            _context = context;
        }

        // GET: Get all active suppliers
        public async Task<List<SupplierReadDto>> GetAllAsync()
        {
            var suppliers = await _context.Suppliers
                .Where(s => s.IsActive)
                .OrderBy(s => s.Name)
                .ToListAsync();

            return suppliers.Select(MapToReadDto).ToList();
        }

        // GET: Get supplier by ID
        public async Task<SupplierReadDto?> GetByIdAsync(int id)
        {
            var supplier = await _context.Suppliers
                .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            if (supplier == null)
                return null;

            return MapToReadDto(supplier);
        }

        // POST: Create supplier
        public async Task<SupplierReadDto?> CreateAsync(SupplierCreateDto dto)
        {
            var supplier = new Supplier
            {
                Name = dto.Name,
                ContactPerson = dto.ContactPerson,
                Phone = dto.Phone,
                Email = dto.Email,
                Address = dto.Address,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };

            _context.Suppliers.Add(supplier);

            await _context.SaveChangesAsync();

            return MapToReadDto(supplier);
        }

        // PUT: Update supplier
        public async Task<bool> UpdateAsync(int id, SupplierUpdateDto dto)
        {
            var supplier = await _context.Suppliers
                .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            if (supplier == null)
                return false;

            supplier.Name = dto.Name;
            supplier.ContactPerson = dto.ContactPerson;
            supplier.Phone = dto.Phone;
            supplier.Email = dto.Email;
            supplier.Address = dto.Address;
            supplier.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();

            return true;
        }

        // DELETE: Deactivate supplier
        public async Task<bool> DeleteAsync(int id)
        {
            var supplier = await _context.Suppliers
                .FirstOrDefaultAsync(s => s.Id == id && s.IsActive);

            if (supplier == null)
                return false;

            supplier.IsActive = false;

            await _context.SaveChangesAsync();

            return true;
        }

        // Mapping Entity to DTO
        private static SupplierReadDto MapToReadDto(Supplier supplier)
        {
            return new SupplierReadDto
            {
                Id = supplier.Id,
                Name = supplier.Name,
                ContactPerson = supplier.ContactPerson,
                Phone = supplier.Phone,
                Email = supplier.Email,
                Address = supplier.Address,
                IsActive = supplier.IsActive,
                CreatedAtUtc = supplier.CreatedAtUtc
            };
        }
    }
}

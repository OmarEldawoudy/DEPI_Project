using MedicalStore.Api.Models;
using MedicalStore_Api.DTOs.Addresses;
using Microsoft.EntityFrameworkCore;
using MedicalStore_Api.Services.Interfaces;
using MedicalStore_Api.Data;


namespace MedicalStore_Api.Services.Implementations
{
    public class AddressService:IAddressService
    {
        private readonly AppDbContext _context;

        public AddressService(AppDbContext context)
        {
            _context = context;
        }
     // Get all addresses belonging to the current user
        public async Task<List<AddressReadDto>> GetMyAddressesAsync(int userId)
        {
            var addresses = await _context.CustomerAddresses
                .AsNoTracking()
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.IsDefault)
                .ThenByDescending(a => a.CreatedAtUtc)
                .ToListAsync();

            return addresses.Select(MapToReadDto).ToList();
        }

        // Get one address only if it belongs to the current user
        public async Task<AddressReadDto?> GetByIdAsync(int id, int userId)
        {
            var address = await _context.CustomerAddresses
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return null;

            return MapToReadDto(address);
        }

        // Create a new address
        public async Task<AddressReadDto?> CreateAsync(
            int userId,
            AddressCreateDto dto)
        {
            var userExists = await _context.Users
                .AnyAsync(u => u.Id == userId && u.IsActive);

            if (!userExists)
                return null;

            var existingAddresses = await _context.CustomerAddresses
                .Where(a => a.UserId == userId)
                .ToListAsync();

            // The first address becomes the default automatically
            bool isDefault = dto.IsDefault || !existingAddresses.Any();

            if (isDefault)
            {
                foreach (var address in existingAddresses)
                {
                    address.IsDefault = false;
                }
            }

            var newAddress = new CustomerAddress
            {
                UserId = userId,
                AddressLabel = dto.AddressLabel,
                FullAddress = dto.FullAddress,
                City = dto.City,
                State = dto.State,
                PostalCode = dto.PostalCode,
                IsDefault = isDefault,
                CreatedAtUtc = DateTime.UtcNow
            };

            _context.CustomerAddresses.Add(newAddress);

            await _context.SaveChangesAsync();

            return MapToReadDto(newAddress);
        }

        // Update an address only if it belongs to the current user
        public async Task<bool> UpdateAsync(
            int id,
            int userId,
            AddressUpdateDto dto)
        {
            var address = await _context.CustomerAddresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return false;

            if (dto.IsDefault)
            {
                var otherAddresses = await _context.CustomerAddresses
                    .Where(a => a.UserId == userId && a.Id != id)
                    .ToListAsync();

                foreach (var otherAddress in otherAddresses)
                {
                    otherAddress.IsDefault = false;
                }
            }

            address.AddressLabel = dto.AddressLabel;
            address.FullAddress = dto.FullAddress;
            address.City = dto.City;
            address.State = dto.State;
            address.PostalCode = dto.PostalCode;
            address.IsDefault = dto.IsDefault;

            await _context.SaveChangesAsync();

            return true;
        }

        // Delete an address belonging to the current user
        public async Task<bool> DeleteAsync(int id, int userId)
        {
            var address = await _context.CustomerAddresses
                .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

            if (address == null)
                return false;

            bool wasDefault = address.IsDefault;

            _context.CustomerAddresses.Remove(address);

            // If the deleted address was default,
            // promote another address to become the default
            if (wasDefault)
            {
                var nextAddress = await _context.CustomerAddresses
                    .Where(a => a.UserId == userId && a.Id != id)
                    .OrderByDescending(a => a.CreatedAtUtc)
                    .FirstOrDefaultAsync();

                if (nextAddress != null)
                {
                    nextAddress.IsDefault = true;
                }
            }

            await _context.SaveChangesAsync();

            return true;
        }

        // Convert Entity to DTO
        private static AddressReadDto MapToReadDto(CustomerAddress address)
        {
            return new AddressReadDto
            {
                Id = address.Id,
                AddressLabel = address.AddressLabel,
                FullAddress = address.FullAddress,
                City = address.City,
                State = address.State,
                PostalCode = address.PostalCode,
                IsDefault = address.IsDefault
            };
        }
    }
}

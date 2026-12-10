using MedicalStore.Api.Enums;
using MedicalStore.Api.Models;
using MedicalStore_Api.Data;
using MedicalStore_Api.DTOs.Users;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;


namespace MedicalStore_Api.Services.Implementations
{


    public class UserService : IUserService
    {
        private readonly AppDbContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;

        public UserService(
            AppDbContext context,
            IPasswordHasher<User> passwordHasher)
        {
            _context = context;
            _passwordHasher = passwordHasher;
        }

        // POST: Register
        public async Task<UserReadDto?> RegisterAsync(UserRegisterDto dto)
        {
            // Check if email already exists
            var emailExists = await _context.Users
                .AnyAsync(u => u.Email == dto.Email);

            if (emailExists)
                return null;

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Phone = dto.Phone,

                // Never accept Role from the user
                Role = UserRole.Customer,

                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };

            // Hash the password
            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                dto.Password
            );

            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return MapToReadDto(user);
        }

        // GET: User By ID
        public async Task<UserReadDto?> GetByIdAsync(int id)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id && u.IsActive);

            if (user == null)
                return null;

            return MapToReadDto(user);
        }

        // PUT: Update User
        public async Task<bool> UpdateAsync(int id, UserUpdateDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id && u.IsActive);

            if (user == null)
                return false;

            user.FullName = dto.FullName;
            user.Phone = dto.Phone;

            await _context.SaveChangesAsync();

            return true;
        }

        // PUT: Change Password
        public async Task<bool> ChangePasswordAsync(
            int id,
            ChangePasswordDto dto)
        {
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == id && u.IsActive);

            if (user == null)
                return false;

            // Verify current password
            var result = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                dto.CurrentPassword
            );

            if (result == PasswordVerificationResult.Failed)
                return false;

            // Hash the new password
            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                dto.NewPassword
            );

            await _context.SaveChangesAsync();

            return true;
        }

        // GET: all users with their order totals (admin only)
        public async Task<List<CustomerListDto>> GetAllAsync(int? role)
        {
            var query = _context.Users.AsNoTracking().AsQueryable();

            if (role.HasValue)
            {
                var roleValue = (UserRole)role.Value;
                query = query.Where(u => u.Role == roleValue);
            }

            return await query
                .OrderByDescending(u => u.CreatedAtUtc)
                .Select(u => new CustomerListDto
                {
                    Id = u.Id,
                    FullName = u.FullName,
                    Email = u.Email,
                    Phone = u.Phone,
                    Role = (int)u.Role,
                    IsActive = u.IsActive,
                    CreatedAtUtc = u.CreatedAtUtc,
                    OrdersCount = u.Orders.Count(o =>
                        o.Status != OrderStatus.Cancelled),
                    TotalSpent = u.Orders
                        .Where(o =>
                            o.Status == OrderStatus.Completed ||
                            o.Status == OrderStatus.Delivered)
                        .Sum(o => (decimal?)o.Total) ?? 0m
                })
                .ToListAsync();
        }

        // Mapping Entity to DTO
        private static UserReadDto MapToReadDto(User user)
        {
            return new UserReadDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
                Role = user.Role,
                CreatedAtUtc = user.CreatedAtUtc
            };
        }

    }
}

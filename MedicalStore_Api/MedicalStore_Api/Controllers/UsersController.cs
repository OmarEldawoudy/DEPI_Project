using MedicalStore_Api.DTOs.Users;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        // POST: api/Users/register
        // Register - Public Endpoint
        [AllowAnonymous]
        [HttpPost("register")]
        public async Task<ActionResult<UserReadDto>> Register(
            UserRegisterDto dto)
        {
            var user = await _userService.RegisterAsync(dto);

            if (user == null)
                return BadRequest(new
                {
                    message = "Email already exists."
                });

            return Ok(user);
        }

        // GET: api/Users            (all users)
        // GET: api/Users?role=2     (customers only)
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<ActionResult<List<CustomerListDto>>> GetAll(
            [FromQuery] int? role)
        {
            var users = await _userService.GetAllAsync(role);

            return Ok(users);
        }

        // Get Current User Profile
        [Authorize]
        [HttpGet("me")]
        public async Task<ActionResult<UserReadDto>> GetMyProfile()
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var user = await _userService.GetByIdAsync(userId.Value);

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        // Update Current User Profile
        [Authorize]
        [HttpPut("me")]
        public async Task<IActionResult> UpdateMyProfile(
            UserUpdateDto dto)
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var result = await _userService.UpdateAsync(
                userId.Value, dto);

            if (!result)
                return NotFound(new
                {
                    message = "User not found."
                });

            return Ok(new
            {
                message = "Profile updated successfully."
            });
        }

        // Change Current User Password
        [Authorize]
        [HttpPut("me/change-password")]
        public async Task<IActionResult> ChangeMyPassword(
            ChangePasswordDto dto)
        {
            var userId = GetCurrentUserId();

            if (userId == null)
                return Unauthorized();

            var result = await _userService.ChangePasswordAsync(
                userId.Value, dto);

            if (!result)
                return BadRequest(new
                {
                    message = "Current password is incorrect or user not found."
                });

            return Ok(new
            {
                message = "Password changed successfully."
            });
        }

        // Extract User ID from JWT
        private int? GetCurrentUserId()
        {
            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (int.TryParse(userId, out int id))
                return id;

            return null;
        }


    }
}

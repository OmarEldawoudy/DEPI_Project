using MedicalStore_Api.DTOs.Wholesale;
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
    public class WholesaleController : ControllerBase
    {
        private readonly IWholesaleService _wholesaleService;

        public WholesaleController(IWholesaleService wholesaleService)
        {
            _wholesaleService = wholesaleService;
        }

        private int GetCurrentUserId()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            return int.TryParse(userId, out int id) ? id : 0;
        }

        // Customer: Get my wholesale profile
        [HttpGet("me")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = GetCurrentUserId();

            if (userId == 0)
                return Unauthorized();

            var profile = await _wholesaleService.GetMyProfileAsync(userId);

            if (profile == null)
                return NotFound(new { message = "Wholesale profile not found." });

            return Ok(profile);
        }

        // Customer: Apply for wholesale account
        [HttpPost("apply")]
        public async Task<IActionResult> Apply(WholesaleApplyDto dto)
        {
            var userId = GetCurrentUserId();

            if (userId == 0)
                return Unauthorized();

            var profile = await _wholesaleService.ApplyAsync(userId, dto);

            if (profile == null)
            {
                return Conflict(new
                {
                    message = "You already have a pending or approved wholesale application, or your account is inactive."
                });
            }

            return Ok(profile);
        }

        // Admin: Get pending applications
        [HttpGet("pending")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetPending()
        {
            var profiles = await _wholesaleService.GetPendingAsync();

            return Ok(profiles);
        }

        // Admin: Approve or reject application
        [HttpPatch("{id:int}/review")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Review(
            int id,
            WholesaleReviewDto dto)
        {
            var adminId = GetCurrentUserId();

            if (adminId == 0)
                return Unauthorized();

            var result = await _wholesaleService.ReviewAsync(
                id,
                adminId,
                dto);

            if (!result)
            {
                return BadRequest(new
                {
                    message = "Application not found, already reviewed, or invalid review status."
                });
            }

            return Ok(new
            {
                message = "Wholesale application reviewed successfully."
            });
        }
    }
}

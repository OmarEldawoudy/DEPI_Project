using MedicalStore_Api.DTOs.Addresses;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
     [Authorize]
    public class AddressesController : ControllerBase
    {
      
            private readonly IAddressService _addressService;

            public AddressesController(IAddressService addressService)
            {
                _addressService = addressService;
            }

            // GET: api/Addresses
            [HttpGet]
            public async Task<IActionResult> GetMyAddresses()
            {
                if (!TryGetUserId(out int userId))
                    return Unauthorized();

                var addresses = await _addressService.GetMyAddressesAsync(userId);

                return Ok(addresses);
            }

            // GET: api/Addresses/5
            [HttpGet("{id:int}")]
            public async Task<IActionResult> GetById(int id)
            {
                if (!TryGetUserId(out int userId))
                    return Unauthorized();

                var address = await _addressService.GetByIdAsync(id, userId);

                if (address == null)
                    return NotFound(new { message = "Address not found." });

                return Ok(address);
            }

            // POST: api/Addresses
            [HttpPost]
            public async Task<IActionResult> Create(AddressCreateDto dto)
            {
                if (!TryGetUserId(out int userId))
                    return Unauthorized();

                var address = await _addressService.CreateAsync(userId, dto);

                if (address == null)
                    return BadRequest(new { message = "Unable to create address." });

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = address.Id },
                    address
                );
            }

            // PUT: api/Addresses/5
            [HttpPut("{id:int}")]
            public async Task<IActionResult> Update(int id, AddressUpdateDto dto)
            {
                if (!TryGetUserId(out int userId))
                    return Unauthorized();

                var updated = await _addressService.UpdateAsync(id, userId, dto);

                if (!updated)
                    return NotFound(new { message = "Address not found." });

                return NoContent();
            }

            // DELETE: api/Addresses/5
            [HttpDelete("{id:int}")]
            public async Task<IActionResult> Delete(int id)
            {
                if (!TryGetUserId(out int userId))
                    return Unauthorized();

                var deleted = await _addressService.DeleteAsync(id, userId);

                if (!deleted)
                    return NotFound(new { message = "Address not found." });

                return NoContent();
            }

            // Get current user ID from JWT token
            private bool TryGetUserId(out int userId)
            {
                var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

                return int.TryParse(userIdValue, out userId);
            }
        }
}

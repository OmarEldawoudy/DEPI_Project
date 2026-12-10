
using MedicalStore_Api.DTOs.Inventory;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class StockMovementsController : ControllerBase
    {
        private readonly IStockMovementService _movementService;

        public StockMovementsController(
            IStockMovementService movementService)
        {
            _movementService = movementService;
        }

        // GET: api/StockMovements
        [HttpGet]
        public async Task<ActionResult<List<StockMovementReadDto>>> GetAll()
        {
            var movements = await _movementService.GetAllAsync();

            return Ok(movements);
        }

        // GET: api/StockMovements/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<StockMovementReadDto>> GetById(
            int id)
        {
            var movement = await _movementService.GetByIdAsync(id);

            if (movement == null)
            {
                return NotFound(new
                {
                    message = "Stock movement not found."
                });
            }

            return Ok(movement);
        }

        // GET: api/StockMovements/batch/5
        [HttpGet("batch/{batchId:int}")]
        public async Task<ActionResult<List<StockMovementReadDto>>> GetByBatchId(
            int batchId)
        {
            var movements =
                await _movementService.GetByBatchIdAsync(batchId);

            return Ok(movements);
        }

        // POST: api/StockMovements
        [HttpPost]
        public async Task<ActionResult<StockMovementReadDto>> Create(
            StockMovementCreateDto dto)
        {
            var userIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out var userId))
            {
                return Unauthorized(new
                {
                    message = "Invalid user identity."
                });
            }

            var movement = await _movementService.CreateAsync(
                dto,
                userId
            );

            if (movement == null)
            {
                return BadRequest(new
                {
                    message = "Invalid movement or insufficient stock."
                });
            }

            return CreatedAtAction(
                nameof(GetById),
                new { id = movement.Id },
                movement
            );
        }

        // POST: api/StockMovements/returns
        [HttpPost("returns")]
        public async Task<IActionResult> ProcessReturn(
            StockReturnCreateDto dto)
        {
            var userIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out var userId))
            {
                return Unauthorized(new
                {
                    message = "Invalid user identity."
                });
            }

            var success = await _movementService.ProcessReturnAsync(
                dto,
                userId
            );

            if (!success)
            {
                return BadRequest(new
                {
                    message = "Invalid return, order status, or return quantity."
                });
            }

            return Ok(new
            {
                message = "Return processed successfully."
            });
        }
    }
}

using System.Security.Claims;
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
    public class ProductBatchesController : ControllerBase
    {
        private readonly IProductBatchService _batchService;

        public ProductBatchesController(IProductBatchService batchService)
        {
            _batchService = batchService;
        }

        // GET: api/ProductBatches
        [HttpGet]
        public async Task<ActionResult<List<ProductBatchReadDto>>> GetAll()
        {
            var batches = await _batchService.GetAllAsync();
            return Ok(batches);
        }

        // GET: api/ProductBatches/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<ProductBatchReadDto>> GetById(int id)
        {
            var batch = await _batchService.GetByIdAsync(id);

            if (batch == null)
                return NotFound(new
                {
                    message = "Product batch not found."
                });

            return Ok(batch);
        }

        // GET: api/ProductBatches/product/5
        [HttpGet("product/{productId:int}")]
        public async Task<ActionResult<List<ProductBatchReadDto>>> GetByProductId(
            int productId)
        {
            var batches = await _batchService.GetByProductIdAsync(productId);
            return Ok(batches);
        }

        // GET: api/ProductBatches/expiring?days=30
        [HttpGet("expiring")]
        public async Task<ActionResult<List<ProductBatchReadDto>>> GetExpiring(
            [FromQuery] int days = 30)
        {
            var batches = await _batchService.GetExpiringAsync(days);
            return Ok(batches);
        }

        // POST: api/ProductBatches
        [HttpPost]
        public async Task<IActionResult> Create(ProductBatchCreateDto dto)
        {
            var userIdValue = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            var (result, error) = await _batchService.CreateAsync(dto, userId);

            if (result == null)
                return BadRequest(new
                {
                    message = error ?? "Batch could not be created."
                });

            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Id },
                result);
        }
        // PUT: api/ProductBatches/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id,
            ProductBatchUpdateDto dto)
        {
            var result = await _batchService.UpdateAsync(id, dto);

            if (!result)
                return BadRequest(new
                {
                    message = "Batch not found or invalid update data."
                });

            return Ok(new
            {
                message = "Product batch updated successfully."
            });
        }
    }
}

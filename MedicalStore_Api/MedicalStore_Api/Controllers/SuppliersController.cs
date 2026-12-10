using MedicalStore_Api.DTOs.Suppliers;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class SuppliersController : ControllerBase
    {
        private readonly ISupplierService _supplierService;

        public SuppliersController(ISupplierService supplierService)
        {
            _supplierService = supplierService;
        }

        // GET: api/Suppliers
        [HttpGet]
        public async Task<ActionResult<List<SupplierReadDto>>> GetAll()
        {
            var suppliers = await _supplierService.GetAllAsync();

            return Ok(suppliers);
        }

        // GET: api/Suppliers/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<SupplierReadDto>> GetById(int id)
        {
            var supplier = await _supplierService.GetByIdAsync(id);

            if (supplier == null)
                return NotFound(new { message = "Supplier not found." });

            return Ok(supplier);
        }

        // POST: api/Suppliers
        [HttpPost]
        public async Task<ActionResult<SupplierReadDto>> Create(
            SupplierCreateDto dto)
        {
            var supplier = await _supplierService.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = supplier!.Id },
                supplier
            );
        }

        // PUT: api/Suppliers/5
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id,
            SupplierUpdateDto dto)
        {
            var result = await _supplierService.UpdateAsync(id, dto);

            if (!result)
                return NotFound(new { message = "Supplier not found." });

            return Ok(new { message = "Supplier updated successfully." });
        }

        // DELETE: api/Suppliers/5
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _supplierService.DeleteAsync(id);

            if (!result)
                return NotFound(new { message = "Supplier not found." });

            return Ok(new { message = "Supplier deactivated successfully." });
        }
    }
}

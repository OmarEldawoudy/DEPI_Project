using MedicalStore_Api.DTOs.Products;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }



        // GET: api/Products
        // Public: View approved products
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<List<ProductReadDto>>> GetAll()
        {
            var products = await _productService.GetAllAsync();

            return Ok(products);
        }

        // GET: api/Products/5
        [AllowAnonymous]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<ProductReadDto>> GetById(int id)
        {
            var product = await _productService.GetByIdAsync(id);

            if (product == null)
                return NotFound(new
                {
                    message = "Product not found."
                });

            return Ok(product);
        }

        // POST: api/Products
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<ProductReadDto>> Create(
            ProductCreateDto dto)
        {
            var product = await _productService.CreateAsync(dto);

            if (product == null)
                return BadRequest(new
                {
                    message = "Invalid category or SKU already exists."
                });

            return Ok(product);
        }

        // PUT: api/Products/5
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id, ProductUpdateDto dto)
        {
            var result = await _productService.UpdateAsync(id, dto);

            if (!result)
                return BadRequest(new
                {
                    message = "Product not found or invalid data."
                });

            return Ok(new
            {
                message = "Product updated successfully."
            });
        }

        // DELETE: api/Products/5
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _productService.DeleteAsync(id);

            if (!result)
                return NotFound(new
                {
                    message = "Product not found."
                });

            return Ok(new
            {
                message = "Product deactivated successfully."
            });
        }


    }
}

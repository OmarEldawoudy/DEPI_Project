using MedicalStore_Api.DTOs.Common;
using MedicalStore_Api.DTOs.Products;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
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

        [Authorize(Roles = "Admin")]
        [HttpGet("pending")]
        public async Task<ActionResult<List<ProductReadDto>>> GetPending()
        {
            var products = await _productService.GetPendingAsync();

            return Ok(products);
        }
        // GET: api/Products/search?search=&categoryId=&sort=&page=1&pageSize=9
        // Public: the same approved products, filtered and paged by the server.
        [AllowAnonymous]
        [HttpGet("search")]
        public async Task<ActionResult<PagedResultDto<ProductReadDto>>> Search(
            [FromQuery] ProductQueryDto query)
        {
            var result = await _productService.SearchAsync(query);

            return Ok(result);
        }

        // POST: api/Products/5/image
        // Admin only. multipart/form-data with one field named "file".
        [Authorize(Roles = "Admin")]
        [HttpPost("{id:int}/image")]
        [RequestSizeLimit(6 * 1024 * 1024)]
        public async Task<IActionResult> UploadImage(int id, [FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest(new
                {
                    message = "Choose an image file."
                });

            if (file.Length > 5 * 1024 * 1024)
                return BadRequest(new
                {
                    message = "The image must be 5 MB or smaller."
                });

            string extension = Path.GetExtension(file.FileName)
                .ToLowerInvariant();

            var allowed = new[] { ".jpg", ".jpeg", ".png", ".webp" };

            if (!allowed.Contains(extension))
                return BadRequest(new
                {
                    message = "Use a JPG, PNG or WEBP image."
                });

            string folder = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot", "uploads", "products");

            Directory.CreateDirectory(folder);

            string fileName = "product-" + id + "-" +
                Guid.NewGuid().ToString("N") + extension;

            string fullPath = Path.Combine(folder, fileName);

            using (var stream = System.IO.File.Create(fullPath))
            {
                await file.CopyToAsync(stream);
            }

            // The API serves wwwroot, so the URL is relative to the API root.
            string imageUrl = "/uploads/products/" + fileName;

            var saved = await _productService.SetImageAsync(id, imageUrl);

            if (saved == null)
                return NotFound(new
                {
                    message = "Product not found."
                });

            return Ok(new
            {
                imageUrl = saved
            });
        }

        // PATCH: api/Products/5/approve
        // Admin only: Approve product
        [Authorize(Roles = "Admin")]
        [HttpPatch("{id:int}/approve")]
        public async Task<IActionResult> Approve(int id)
        {
            var result = await _productService.ApproveAsync(id);

            if (!result)
                return NotFound(new
                {
                    message = "Product not found, inactive, or already approved."
                });

            return Ok(new
            {
                message = "Product approved successfully."
            });
        }
    }
}

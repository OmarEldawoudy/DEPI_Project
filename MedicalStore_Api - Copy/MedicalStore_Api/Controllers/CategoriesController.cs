using MedicalStore_Api.DTOs.Categories;
using MedicalStore_Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MedicalStore_Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoriesController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        // GET: api/Categories
        // Public: Anyone can view categories
        [AllowAnonymous]
        [HttpGet]
        public async Task<ActionResult<List<CategoryReadDto>>> GetAll()
        {
            var categories = await _categoryService.GetAllAsync();

            return Ok(categories);
        }

        // GET: api/Categories/5
        [AllowAnonymous]
        [HttpGet("{id:int}")]
        public async Task<ActionResult<CategoryReadDto>> GetById(int id)
        {
            var category = await _categoryService.GetByIdAsync(id);

            if (category == null)
                return NotFound(new
                {
                    message = "Category not found."
                });

            return Ok(category);
        }

        // POST: api/Categories
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<ActionResult<CategoryReadDto>> Create(
            CategoryCreateDto dto)
        {
            var category = await _categoryService.CreateAsync(dto);

            if (category == null)
                return Conflict(new
                {
                    message = "Category name already exists."
                });

            return Ok(category);
        }

        // PUT: api/Categories/5
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id, CategoryUpdateDto dto)
        {
            var result = await _categoryService.UpdateAsync(id, dto);

            if (!result)
                return NotFound(new
                {
                    message = "Category not found or name already exists."
                });

            return Ok(new
            {
                message = "Category updated successfully."
            });
        }

        // DELETE: api/Categories/5
        // Admin only
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _categoryService.DeleteAsync(id);

            if (!result)
                return NotFound(new
                {
                    message = "Category not found."
                });

            return Ok(new
            {
                message = "Category deactivated successfully."
            });
        }
    }
}

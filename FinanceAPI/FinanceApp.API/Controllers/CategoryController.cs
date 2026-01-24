using FinanceApp.Application.Dto;
using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceApp.API.Controllers
{
    [ApiController]
    [Route("api/categories")]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryRepository _categoryRepository;
        private readonly UserManager<User> _userManager;
        public CategoryController(ICategoryRepository categoryRepository, UserManager<User> userManager)
        {
            _categoryRepository = categoryRepository;
            _userManager = userManager;
        }
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var categories = await _categoryRepository.GetAllCategoriesAsync(userId);
            return Ok(categories);
        }
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> RegisterCategory([FromBody] CategoryRequestDto categoryRequestDto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var category = new Category
            {
                Name = categoryRequestDto.Name,
                Description = categoryRequestDto.Description,
                TransactionType = categoryRequestDto.TransactionType,
                UserId = userId
            };

            await _categoryRepository.AddCategoryAsync(category);

            return Ok(category);
        }

        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            bool wasDeleted = await _categoryRepository.DeleteCategoryByIdAsync(id, User.FindFirstValue(ClaimTypes.NameIdentifier));
            if(!wasDeleted)
            {
                return NotFound($"Couldn't find category with id {id}");
            }
            return NoContent();
        }
       
    }
}
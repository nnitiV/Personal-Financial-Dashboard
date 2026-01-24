using FinanceApp.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace FinanceApp.Application.Interfaces
{
    public interface ICategoryRepository
    {
        // Define methods for category repository
        Task<List<Category>> GetAllCategoriesAsync(string userId);
        Task<Category> GetCategoryByIdAsync(int categoryId, string userId);
        Task AddCategoryAsync(Category category);
        Task UpdateCategoryAsync(Category category);
        Task<Boolean> DeleteCategoryByIdAsync(int categoryId, string userid);
    }
}

using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
using FinanceApp.Domain.Enum;
using FinanceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Infrastructure.Repositories
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly AppDbContext _context;
        public CategoryRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddCategoryAsync(Category category)
        {
            await _context.Categories.AddAsync(category);
            await _context.SaveChangesAsync();
        }

        public async Task<Boolean> DeleteCategoryByIdAsync(int categoryId, string userid)
        {
            // 1. Get the category (Verify ownership)
            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userid);

            if (category == null) return false;

            // 2. Delete the Category
            _context.Categories.Remove(category);

            var rowsAffected = await _context.SaveChangesAsync();
            return rowsAffected > 0;
        }
        public async Task<List<Category>> GetAllCategoriesAsync(string userId)
        {
            return await _context.Categories
                .Where(c => c.UserId == userId)
                .OrderBy(c => c.Name)
                .ToListAsync();
        }


        public async Task<Category> GetCategoryByIdAsync(int categoryId, string userId)
        {
            return await _context.Categories.FirstOrDefaultAsync(c => c.UserId == userId && c.Id == categoryId);
        }

        public async Task UpdateCategoryAsync(Category category)
        {
            await _context.Categories.Where(c => c.Id == category.Id && c.UserId == category.UserId)
                .ExecuteUpdateAsync(c => c
                    .SetProperty(c => c.Name, category.Name)
                    .SetProperty(c => c.Description, category.Description)
                    .SetProperty(c => c.TransactionType, category.TransactionType)
                );
        }
    }
}
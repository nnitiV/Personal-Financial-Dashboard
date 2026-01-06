using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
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

        public async Task DeleteCategoryByIdAsync(int categoryId, string userid)
        {
            await _context.Categories.Where(c => c.Id == categoryId && c.UserId == userid)
                .ExecuteDeleteAsync();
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
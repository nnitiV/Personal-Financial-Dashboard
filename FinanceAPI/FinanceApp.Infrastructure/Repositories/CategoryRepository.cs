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

        public async Task DeleteCategoryByIdAsync(int categoryId, string userid)
        {
            // 1. Get the category first (to check ownership and Type)
            var category = await _context.Categories
                .FirstOrDefaultAsync(c => c.Id == categoryId && c.UserId == userid);

            if (category == null) return;

            // 2. Fetch the transactions manually
            // Since 'Category' doesn't have a list, we ask the Transactions table directly
            var transactionsToDelete = await _context.Transactions
                .Where(t => t.CategoryId == categoryId)
                .ToListAsync();

            // 3. Loop to fix Wallet Balances
            foreach (var transaction in transactionsToDelete)
            {
                var wallet = await _context.Wallets.FindAsync(transaction.WalletId);

                if (wallet != null)
                {
                    // REVERSE the logic to Refund:
                    if (category.TransactionType == TransactionType.Expense)
                    {
                        wallet.Balance += transaction.Amount; // Give money back
                    }
                    else
                    {
                        wallet.Balance -= transaction.Amount; // Remove earned money
                    }
                }
            }

            // 4. Delete the Category
            // Because your DB has Cascade Delete, this will also wipe the transactions from the DB.
            _context.Categories.Remove(category);

            await _context.SaveChangesAsync();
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
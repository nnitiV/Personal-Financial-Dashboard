using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
using FinanceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Infrastructure.Repositories
{
    public class TransactionRepository : ITransactionRepository
    {
        private readonly AppDbContext _context;
        public TransactionRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddTransactionAsync(Transaction transaction)
        {
            await _context.Transactions.AddAsync(transaction);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteTransactionByIdAsync(int transactionId, string userid)
        {
            await _context.Transactions.Where(t => t.Id == transactionId && t.UserId == userid)
                .ExecuteDeleteAsync();
        }

        public async Task<Transaction> GetTransactionByIdAsync(int transactionId, string userId)
        {
            return await _context.Transactions.FirstOrDefaultAsync(t => t.Id == transactionId && t.UserId == userId);
        }


        public Task<List<Transaction>> GetAllTransactionsAsync(string userId)
        {
            return _context.Transactions
                .Where(t => t.UserId == userId)
                .ToListAsync();
        }

        public async Task<List<Transaction>> GetAllTransactionsMonthlyAsync(string userId, DateTime date)
        {
            return await _context.Transactions
                .Where(t => t.UserId == userId &&
                            t.Date.Year == date.Year &&
                            t.Date.Month == date.Month)
                .ToListAsync();
        }
        public async Task UpdateTransactionAsync(Transaction transaction)
        {
            await _context.Transactions.Where(t => t.Id == transaction.Id).ExecuteUpdateAsync(t => t
                .SetProperty(p => p.Amount, transaction.Amount)
                .SetProperty(p => p.CategoryId, transaction.CategoryId)
                .SetProperty(p => p.WalletId, transaction.WalletId)
                .SetProperty(p => p.WalletDestinationId, transaction.WalletDestinationId)
                .SetProperty(p => p.UpdatedAt, DateTime.UtcNow)
            );
        }
    }
}

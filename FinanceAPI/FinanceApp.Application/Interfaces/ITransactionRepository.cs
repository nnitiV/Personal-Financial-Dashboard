using FinanceApp.Domain.Entities;

namespace FinanceApp.Application.Interfaces
{
    public interface ITransactionRepository
    {
        Task<List<Transaction>> GetAllTransactionsAsync(string userId);
        Task<List<Transaction>> GetAllTransactionsMonthlyAsync(string userId, DateTime date);
        Task<Transaction> GetTransactionByIdAsync(int transactionId, string userId);
        Task AddTransactionAsync(Transaction transaction);
        Task UpdateTransactionAsync(Transaction transaction);
        Task DeleteTransactionByIdAsync(int transactionId, string userid);
    }
}

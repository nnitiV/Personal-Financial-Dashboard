using FinanceApp.Domain.Entities;

namespace FinanceApp.Application.Services
{
    public interface ITransactionService
    {
        Task<Transaction> MakeTransactionAsync(Transaction transaction, string loggedUserId);
        Task<List<Transaction>> GetTransactionsAsync(string loggedUserId);
        Task<bool> DeleteTransactionById(string loggedUserId, int transactionId);
        Task<Transaction> GetTransactionById(int id, string userId);
        Task UpdateTransactionAsync(Transaction transaction, string loggedUserId);
    }
}

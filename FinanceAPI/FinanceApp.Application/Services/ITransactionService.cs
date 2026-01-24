using FinanceApp.Application.Dto;
using FinanceApp.Domain.Entities;

namespace FinanceApp.Application.Services
{
    public interface ITransactionService
    {
        Task<Transaction> MakeTransactionAsync(Transaction transaction, string loggedUserId);
        Task<List<Transaction>> GetTransactionsAsync(string loggedUserId);
        Task<(bool success, string message)> DeleteTransactionById(string loggedUserId, Transaction transaction);
        Task<Transaction> GetTransactionById(int id, string userId);
        Task<(Boolean success, string message)> UpdateTransactionAsync(TransactionUpdateRequestDto transaction, string loggedUserId);
    }
}

using FinanceApp.Application.Interfaces;
using FinanceApp.Application.Services;
using FinanceApp.Domain.Entities;
using FinanceApp.Domain.Enum;

namespace FinanceApp.Infrastructure.Service
{
    public class TransactionService : ITransactionService
    {
        private readonly ITransactionRepository _transactionRepository;
        private readonly IWalletRepository _walletRepository;
        private readonly ICategoryRepository _categoryRepository;
        public TransactionService(ITransactionRepository transactionRepository, IWalletRepository walletRepository, ICategoryRepository categoryRepository)
        {
            _transactionRepository = transactionRepository;
            _walletRepository = walletRepository;
            _categoryRepository = categoryRepository;
        }

        public Task<List<Transaction>> GetTransactionsAsync(string loggedUserId)
        {
            return _transactionRepository.GetAllTransactionsAsync(loggedUserId);
        }

        public Task<Transaction> GetTransactionById(int id, string userId)
        {
            return _transactionRepository.GetTransactionByIdAsync(id, userId);
        }

        public async Task<Transaction> MakeTransactionAsync(Transaction transaction, string loggedUserId)
        {
            if (transaction.UserId != loggedUserId)
            {
                throw new UnauthorizedAccessException("You are not authorized to make this transaction.");
            }

            transaction.UserId = loggedUserId;

            Category category = transaction.Category;

            if(category == null)
            {
                throw new ArgumentException("Invalid category.");
            }

            Wallet wallet = transaction.Wallet;

            if(wallet == null)
            {
                throw new ArgumentException("Invalid wallet.");
            }

            if (transaction.WalletDestinationId.HasValue && transaction.WalletDestinationId != 0)
            {
                // TRANSFER MATH: Always Subtract from Source, Add to Dest
                wallet.Balance -= transaction.Amount;

                Wallet destinationWallet = await _walletRepository.GetWalletDestinationByIdAsync(transaction.WalletDestinationId.Value);
                if (destinationWallet == null) throw new ArgumentException("Invalid destination wallet.");

                destinationWallet.Balance += transaction.Amount;
                await _walletRepository.UpdateWalletAsync(destinationWallet);
            }
            else
            {
                // 2. STANDARD LOGIC (Only if NOT a transfer)
                if (category.TransactionType == TransactionType.Expense)
                {
                    wallet.Balance -= transaction.Amount;
                }
                else // Income
                {
                    wallet.Balance += transaction.Amount;
                }
            }

            if (transaction.WalletDestinationId == 0)
            {
                transaction.WalletDestinationId = null;
            }

            await _walletRepository.UpdateWalletAsync(wallet);

            await _transactionRepository.AddTransactionAsync(transaction);

            return transaction;
        }
        public async Task<bool> DeleteTransactionById(string loggedUserId, int  transactionId)
        {
            await _transactionRepository.DeleteTransactionByIdAsync(transactionId, loggedUserId);
            return true;
        }

        public async Task UpdateTransactionAsync(Transaction transaction, string loggedUserId)
        {
            await _transactionRepository.UpdateTransactionAsync(transaction);
        }
    }
}

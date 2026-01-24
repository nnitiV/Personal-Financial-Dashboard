using FinanceApp.Application.Dto;
using FinanceApp.Application.Interfaces;
using FinanceApp.Application.Services;
using FinanceApp.Domain.Entities;
using FinanceApp.Domain.Enum;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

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
        public async Task<(bool success, string message)> DeleteTransactionById(string loggedUserId, Transaction transaction)
        {
            if(transaction == null)
            {
                return (false, "Please, provide a valid transaction.");
            }
            
            if (transaction.WalletId == null)
            {
                return (false, "Transaction with id " + transaction.Id + " has no associated wallet.");
            }

            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transaction.WalletId.Value, transaction.UserId);
            if (wallet == null)
            {
                return (false, "Wallet associated with transaction id " + transaction.Id + " not found.");
            }

            Category category = await _categoryRepository.GetCategoryByIdAsync(transaction.CategoryId.Value, transaction.UserId);
            if (category == null)
            {
                return (false, "Category associated with transaction id " + transaction.Id + " not found.");
            }

            Wallet walletDestination = null;
            if (transaction.WalletDestinationId.HasValue && transaction.WalletDestinationId != 0)
            {
                walletDestination = await _walletRepository.GetWalletByIdAsync(transaction.WalletDestinationId.Value, loggedUserId);
            }
            if (transaction != null)
            {
                if (walletDestination != null)
                {
                    wallet.Balance += transaction.Amount;
                    walletDestination.Balance -= transaction.Amount;
                }
                else
                {
                    if (category.TransactionType == TransactionType.Expense)
                    {
                        wallet.Balance += transaction.Amount;
                    }
                    else if (category.TransactionType == TransactionType.Income)
                    {
                        wallet.Balance -= transaction.Amount;
                    }
                }
            }

            await _walletRepository.UpdateWalletAsync(wallet);
            if (walletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(walletDestination);
            }

            await _transactionRepository.DeleteTransactionByIdAsync(transaction.Id, loggedUserId);
            return (true, "Transaction deleted with success.");
        }
        public async Task<(Boolean success, string message)> UpdateTransactionAsync(TransactionUpdateRequestDto transaction, string loggedUserId)
        {
            if (transaction == null)
            {
                return (false, "Please, provide a valid transaction.");
            }
            if (loggedUserId == null)
            {
                return (false, "Please, provide a valid user id.");
            }
            
            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transaction.WalletId.Value, loggedUserId);
            if(wallet == null)
            {
                return (false, "Could not find a wallet associated with the transaction.");
            }
            Category category = await _categoryRepository.GetCategoryByIdAsync(transaction.CategoryId.Value, loggedUserId);
            if(category == null)
            {
                return (false, "Could not find a category associated with the transaction");
            }

            // Revert old transaction
            Transaction oldTransaction = await GetTransactionById(transaction.Id, loggedUserId);
            if (oldTransaction.WalletId == transaction.WalletId && oldTransaction.WalletDestinationId == transaction.WalletDestinationId && oldTransaction.Amount == transaction.Amount &&
                oldTransaction.CategoryId == transaction.CategoryId)
            {
                return (false, "No changes in the transaction.");
            }
            Category oldCategory = transaction.CategoryId == oldTransaction.CategoryId ? category : await _categoryRepository.GetCategoryByIdAsync(oldTransaction.CategoryId.Value, loggedUserId);
            Wallet oldWallet = transaction.WalletId == oldTransaction.WalletId ? wallet : await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletId.Value, loggedUserId);
            Wallet oldWalletDestination = oldTransaction.WalletDestinationId == null ? null : await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletDestinationId.Value, loggedUserId);

            if (oldWalletDestination != null)
            {
                oldWalletDestination.Balance -= oldTransaction.Amount;
                oldWallet.Balance += oldTransaction.Amount;
            }
            else if (oldCategory.TransactionType == TransactionType.Expense)
            {
                oldWallet.Balance += oldTransaction.Amount;
            }
            else
            {
                oldWallet.Balance -= oldTransaction.Amount;
            }

            Wallet walletDestination = transaction.WalletDestinationId == null ? null : await _walletRepository.GetWalletByIdAsync(transaction.WalletDestinationId.Value, loggedUserId);

            if (walletDestination != null)
            {
                wallet.Balance -= transaction.Amount;
                walletDestination.Balance += transaction.Amount;
            }
            else if (category.TransactionType == TransactionType.Expense)
            {
                wallet.Balance -= transaction.Amount;
            }
            else
            {
                wallet.Balance += transaction.Amount;
            }

            await _walletRepository.UpdateWalletAsync(wallet);
            if (walletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(walletDestination);
            }
            if (oldWallet != null)
            {
                await _walletRepository.UpdateWalletAsync(oldWallet);
            }
            if (oldWalletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(oldWalletDestination);
            }

            Transaction transactionToSave = new Transaction
            {
                Id = transaction.Id,
                CategoryId = transaction.CategoryId,
                Category = category,
                Amount = transaction.Amount,
                UserId = transaction.UserId,
                Date = transaction.Date,
                WalletId = transaction.WalletId,
                Wallet = wallet,
                WalletDestinationId = transaction.WalletDestinationId
            };

            await _transactionRepository.UpdateTransactionAsync(transactionToSave);

            return (true, "Transaction updated with success.");
        }

    }
}

using FinanceApp.Application.Dto;
using FinanceApp.Application.Interfaces;
using FinanceApp.Application.Services;
using FinanceApp.Domain.Entities;
using FinanceApp.Domain.Enum;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceApp.API.Controllers
{
    [ApiController]
    [Route("api/transactions")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class TransactionController : ControllerBase
    {
        private readonly ITransactionService _transactionService;
        private readonly ICategoryRepository _categoryRepository;
        private readonly IWalletRepository _walletRepository;
        private readonly UserManager<User> _userManager;
        public TransactionController(ITransactionService transactionService, ICategoryRepository categoryRepository, UserManager<User> userManager,
            IWalletRepository walletRepository)
        {
            _transactionService = transactionService;
            _userManager = userManager;
            _categoryRepository = categoryRepository;
            _walletRepository = walletRepository;
        }
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetTransactions()
        {
            User user = await _userManager.FindByIdAsync(User.FindFirstValue(ClaimTypes.NameIdentifier));
            var transactions = await _transactionService.GetTransactionsAsync(user.Id);
            return Ok(transactions);
        }
        [Authorize]
        [HttpPut]
        public async Task<IActionResult> UpdateTransactionAsync([FromBody] TransactionUpdateRequestDto transactionToUpdateDto)
        {
            if (transactionToUpdateDto.CategoryId == null || transactionToUpdateDto.WalletId == null)
            {
                return BadRequest("Category ID & Wallet ID are required.");
            }

            User user = await _userManager.FindByIdAsync(User.FindFirstValue(ClaimTypes.NameIdentifier));
            if (user == null)
            {
                return Unauthorized("User not found.");
            }

            int id = transactionToUpdateDto.Id;
            Transaction oldTransaction = await _transactionService.GetTransactionById(id, user.Id);
            if (oldTransaction == null)
            {
                return NotFound("Transaction with id " + id + " not found.");

            }

            Category category = await _categoryRepository.GetCategoryByIdAsync(transactionToUpdateDto.CategoryId.Value, user.Id);
            if (category == null)
            {
                return BadRequest("Category associated with transaction id " + id + " not found.");
            }

            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transactionToUpdateDto.WalletId.Value, user.Id);
            if (wallet == null)
            {
                return BadRequest("Wallet associated with transaction id " + id + " not found.");
            }

            Wallet oldWallet = null;
            if (oldTransaction.WalletId != transactionToUpdateDto.WalletId)
            {
                oldWallet = await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletId.Value, user.Id);
            }

            Category oldCategory = await _categoryRepository.GetCategoryByIdAsync(oldTransaction.CategoryId.Value, user.Id);
            if (oldCategory == null)
            {
                return BadRequest("Old category associated with transaction id " + id + " not found.");
            }

            if (oldTransaction.WalletId == transactionToUpdateDto.WalletId &&
                oldTransaction.Amount == transactionToUpdateDto.Amount &&
                oldTransaction.CategoryId == transactionToUpdateDto.CategoryId &&
                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
            {
                return BadRequest("No changes detected in the transaction.");
            }

            Wallet oldWalletDestination = null;
            if (oldTransaction.WalletDestinationId.HasValue && oldTransaction.WalletDestinationId > 0)
            {
                oldWalletDestination = await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletDestinationId.Value, user.Id);
            }

            Wallet walletDestination = null;
            if (transactionToUpdateDto.WalletDestinationId.HasValue && transactionToUpdateDto.WalletDestinationId > 0)
            {
                walletDestination = await _walletRepository.GetWalletByIdAsync(transactionToUpdateDto.WalletDestinationId.Value, user.Id);
            }

            if (walletDestination != null && walletDestination.Id != oldTransaction.WalletDestinationId)
            {
                walletDestination.Balance += transactionToUpdateDto.Amount;
            }

            if (oldWalletDestination != null && oldWalletDestination.Id != transactionToUpdateDto.WalletDestinationId)
            {
                oldWalletDestination.Balance -= oldTransaction.Amount;
            }
            
            if(walletDestination != null && walletDestination.Id == oldTransaction.Wallet.Id)
            {
                walletDestination.Balance += oldTransaction.Amount;
            }

            if (oldTransaction.WalletId == transactionToUpdateDto.WalletId) // Same Wallet
            {
                if (oldTransaction.CategoryId == transactionToUpdateDto.CategoryId) // Same Category - Same Wallet
                {
                    if (oldTransaction.Amount != transactionToUpdateDto.Amount) // Different Amount - Same Category - Same Wallet 
                    {
                        if (walletDestination == null && oldWalletDestination == null) // Different Amount - Same Category - Same Wallet - No Wallet Destination
                        {
                            decimal amountDifference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance -= amountDifference;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance += amountDifference;
                            }
                        }
                        else
                        {
                            if (walletDestination != null) // Different Amount - Same Category - Same Wallet - There is a wallet destination
                            {
                                decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                                wallet.Balance -= difference;
                                if ((oldWallet != null && walletDestination.Id != oldWallet.Id && walletDestination.Id != oldTransaction.WalletDestinationId) ||
                                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
                                {
                                    walletDestination.Balance += difference;
                                }
                            }
                            else if (oldWalletDestination != null) // Same Amount - Same Category - Same Wallet - There is no wallet destination & There was a wallet destination
                            {
                                if (category.TransactionType == TransactionType.Expense)
                                {
                                    wallet.Balance -= (transactionToUpdateDto.Amount + oldTransaction.Amount);
                                }
                                else if (category.TransactionType == TransactionType.Income)
                                {
                                    wallet.Balance += (transactionToUpdateDto.Amount + oldTransaction.Amount);
                                }
                            }
                        }
                    }
                    else // Same Amount - Same Category - Same Wallet
                    {
                        if (walletDestination != null) // Same Amount - Same Category - Same Wallet - There is a wallet destination
                        {
                            if (oldWalletDestination == null && category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance -= (transactionToUpdateDto.Amount + oldTransaction.Amount);
                            }
                        }
                        else if (oldWalletDestination != null) // Same Amount - Same Category - Same Wallet - There is no wallet destination & There was a wallet destination
                        {
                            if (category.TransactionType == TransactionType.Expense && wallet.Id != oldTransaction.WalletId)
                            {
                                wallet.Balance -= (transactionToUpdateDto.Amount + oldTransaction.Amount);
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance += (transactionToUpdateDto.Amount + oldTransaction.Amount);
                            }
                        }
                    }
                }
                else // Different Category - Same Wallet
                {
                    if (oldTransaction.Amount != transactionToUpdateDto.Amount) // Different Amount - Different Category - Same Wallet
                    {
                        if(walletDestination == null && oldWalletDestination == null)
                        {
                            // Revert old transaction 
                            if (oldCategory.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance += oldTransaction.Amount;
                            }
                            else
                            {
                                wallet.Balance -= oldTransaction.Amount;
                            }
                            // Apply new transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                        else if(walletDestination != null) 
                        {
                            decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            wallet.Balance -= difference;
                            if ((oldWallet != null && walletDestination.Id != oldWallet.Id && walletDestination.Id != oldTransaction.WalletDestinationId) ||
                                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
                            {
                                walletDestination.Balance += difference;
                            }
                        }
                    }
                    else // Same Amount - Different Category - Same Wallet
                    {
                        if(walletDestination == null && oldWalletDestination == null) 
                        {
                            // Revert old transaction 
                            if (oldCategory.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance += oldTransaction.Amount;
                            }
                            else
                            {
                                wallet.Balance -= oldTransaction.Amount;
                            }
                            // Apply new transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                    }
                }
            }
            else // Different Wallet
            {
                if (oldTransaction.CategoryId == transactionToUpdateDto.CategoryId) // Same Category - Different Wallet
                {
                    if (oldTransaction.Amount != transactionToUpdateDto.Amount) // Different Amount - Same Category - Different Wallet
                    {
                        if(walletDestination == null && oldWalletDestination == null) 
                        {
                            // Revert old transaction & Apply new transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance += oldTransaction.Amount;
                                }
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance -= oldTransaction.Amount;
                                }
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                        else if (walletDestination != null) 
                        {
                            if(oldWallet != null)
                            {
                                oldWallet.Balance += oldTransaction.Amount;
                            }
                            wallet.Balance -= transactionToUpdateDto.Amount;
                            decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            if(oldTransaction.WalletDestinationId == walletDestination.Id)
                            {
                                walletDestination.Balance += difference;
                            }
                        }
                    }
                    else // Same Amount - Same Category - Different Wallet
                    {
                        if(walletDestination == null && oldWalletDestination == null) // Same Amount - Same Category - Different Wallet - No Wallet Destination
                        {
                            // Revert old transaction & Apply new transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance += oldTransaction.Amount;
                                }
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance -= oldTransaction.Amount;
                                }
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                        else if(walletDestination != null)
                        {
                            wallet.Balance -= transactionToUpdateDto.Amount;
                            if(oldWallet != null && oldWallet.Id != walletDestination.Id)
                            {
                                oldWallet.Balance += transactionToUpdateDto.Amount;
                            }
                            decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            if ((oldWallet != null && walletDestination.Id != oldWallet.Id && walletDestination.Id != oldTransaction.WalletDestinationId) ||
                                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
                            {
                                walletDestination.Balance += difference;

                            }
                        }
                        else if (oldWalletDestination != null)
                        {
                            if (category.TransactionType == TransactionType.Expense && wallet.Id != oldTransaction.WalletId)
                            {
                                wallet.Balance -= (transactionToUpdateDto.Amount);
                            }
                            else if (category.TransactionType == TransactionType.Income && wallet.Id != oldTransaction.WalletId)
                            {
                                wallet.Balance += (transactionToUpdateDto.Amount);
                            }
                            if(oldWallet != null && oldWallet.Id != wallet.Id && oldCategory.TransactionType == TransactionType.Expense)
                            {
                                oldWallet.Balance += oldTransaction.Amount;
                            }
                        }
                    }
                }
                else // Different Category - Different Wallet
                {
                    if (oldTransaction.Amount != transactionToUpdateDto.Amount) // Different Amount - Different Category - Different Wallet
                    {
                        if(walletDestination == null && oldWalletDestination == null)
                        {
                            // Revert old transaction 
                            if (oldCategory.TransactionType == TransactionType.Expense)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance += oldTransaction.Amount;
                                }
                            }
                            else if (oldCategory.TransactionType == TransactionType.Income)
                            {
                                if (oldWallet != null)
                                {
                                    oldWallet.Balance -= oldTransaction.Amount;
                                }
                            }
                            // Apply new transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else if (category.TransactionType == TransactionType.Income)
                            {
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                        else if(walletDestination != null ) 
                        { 
                            wallet.Balance -= transactionToUpdateDto.Amount;
                            if(oldWallet != null )
                            {
                                oldWallet.Balance += oldTransaction.Amount;
                            }
                            decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            if ((oldWallet != null && walletDestination.Id != oldWallet.Id && walletDestination.Id != oldTransaction.WalletDestinationId) ||
                                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
                            {
                                walletDestination.Balance += difference;
                            }
                        }
                    }
                    else // Same Amount - Different Category - Different Wallelt
                    {
                        if(walletDestination == null && oldWalletDestination == null) // Same Amount - Different Category - Different Wallelt - No wallet destination
                        {
                            // Revert Old Transaction
                            if (oldWallet != null)
                            {
                                if (oldCategory.TransactionType == TransactionType.Expense)
                                {
                                    oldWallet.Balance += oldTransaction.Amount;
                                }
                                else
                                {
                                    oldWallet.Balance -= oldTransaction.Amount;
                                }
                            }

                            // Apply New Transaction
                            if (category.TransactionType == TransactionType.Expense)
                            {
                                wallet.Balance -= transactionToUpdateDto.Amount;
                            }
                            else
                            {
                                wallet.Balance += transactionToUpdateDto.Amount;
                            }
                        }
                        else if(walletDestination != null)
                        {
                            wallet.Balance -= transactionToUpdateDto.Amount;
                            if(oldWallet != null)
                            { 
                                oldWallet.Balance += oldTransaction.Amount;
                            }
                            decimal difference = transactionToUpdateDto.Amount - oldTransaction.Amount;
                            if ((oldWallet != null && walletDestination.Id != oldWallet.Id && walletDestination.Id != oldTransaction.WalletDestinationId) ||
                                oldTransaction.WalletDestinationId == transactionToUpdateDto.WalletDestinationId)
                            {
                                walletDestination.Balance += difference;
                            }
                        }
                    }
                }
            }

            await _walletRepository.UpdateWalletAsync(wallet);
            if (oldWallet != null)
            {
                await _walletRepository.UpdateWalletAsync(oldWallet);
            }
            if (walletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(walletDestination);
            }
            if (oldWalletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(oldWalletDestination);
            }

            Transaction transaction = new Transaction
            {
                CategoryId = transactionToUpdateDto.CategoryId,
                Category = category,
                Amount = transactionToUpdateDto.Amount,
                UserId = transactionToUpdateDto.UserId,
                User = user,
                Date = transactionToUpdateDto.Date,
                WalletId = transactionToUpdateDto.WalletId,
                Wallet = wallet,
                WalletDestinationId = transactionToUpdateDto.WalletDestinationId
            };

            await _transactionService.UpdateTransactionAsync(transaction, user.Id);

            return Ok(transaction);
        }
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> AddTransactionPost([FromBody] TransactionRequestDto transactionRequestDto)
        {
            if (transactionRequestDto.CategoryId == null || transactionRequestDto.WalletId == null)
            {
                return BadRequest("Category ID & Wallet ID are required.");
            }

            User user = await _userManager.FindByIdAsync(User.FindFirstValue(ClaimTypes.NameIdentifier));
            if (user == null)
            {
                return Unauthorized("User not found.");
            }

            int id = transactionRequestDto.Id.Value;

            Category category = await _categoryRepository.GetCategoryByIdAsync(transactionRequestDto.CategoryId.Value, user.Id);
            if (category == null)
            {
                return BadRequest("Category associated with transaction id " + id + " not found.");
            }

            if (transactionRequestDto.WalletId == null)
            {
                return BadRequest("Transaction with id " + id + " has no associated wallet.");
            }

            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transactionRequestDto.WalletId.Value, user.Id);
            if (wallet == null)
            {
                return BadRequest("Wallet associated with transaction id " + id + " not found.");
            }

            Transaction transaction = new Transaction
            {
                CategoryId = transactionRequestDto.CategoryId,
                Category = category,
                Amount = transactionRequestDto.Amount,
                UserId = user.Id,
                User = user,
                Date = DateTime.UtcNow,
                WalletId = transactionRequestDto.WalletId,
                Wallet = wallet,
                WalletDestinationId = transactionRequestDto.WalletDestinationId
            };

            await _transactionService.MakeTransactionAsync(transaction, user.Id);

            return Ok(transaction);
        }
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTransactionById(int id)
        {
            if (id <= 0)
            {
                return BadRequest("Please, send a valid transaction id.");
            }

            User user = await _userManager.FindByIdAsync(User.FindFirstValue(ClaimTypes.NameIdentifier));
            if (user == null)
            {
                return Unauthorized("User not found.");
            }

            Transaction transactionToDelete = await _transactionService.GetTransactionById(id, user.Id);
            if (transactionToDelete == null)
            {
                return NotFound("Transaction with id " + id + " not found.");

            }

            Category category = await _categoryRepository.GetCategoryByIdAsync(transactionToDelete.CategoryId.Value, user.Id);
            if (category == null)
            {
                return BadRequest("Category associated with transaction id " + id + " not found.");
            }

            if (transactionToDelete.WalletId == null)
            {
                return BadRequest("Transaction with id " + id + " has no associated wallet.");
            }

            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transactionToDelete.WalletId.Value, user.Id);
            if (wallet == null)
            {
                return BadRequest("Wallet associated with transaction id " + id + " not found.");
            }

            Wallet walletDestination = null;
            if (transactionToDelete.WalletDestinationId.HasValue && transactionToDelete.WalletDestinationId != 0)
            {
                walletDestination = await _walletRepository.GetWalletByIdAsync(transactionToDelete.WalletDestinationId.Value, user.Id);
            }
            if (wallet != null)
            {
                if (walletDestination != null)
                {
                    wallet.Balance += transactionToDelete.Amount;
                    walletDestination.Balance -= transactionToDelete.Amount;
                }
                else
                {
                    if (category.TransactionType == TransactionType.Expense)
                    {
                        wallet.Balance += transactionToDelete.Amount;
                    }
                    else if (category.TransactionType == TransactionType.Income)
                    {
                        wallet.Balance -= transactionToDelete.Amount;
                    }
                }
            }

            await _walletRepository.UpdateWalletAsync(wallet);
            if (walletDestination != null)
            {
                await _walletRepository.UpdateWalletAsync(walletDestination);
            }

            bool wasDeleted = await _transactionService.DeleteTransactionById(user.Id, id);
            if (!wasDeleted)
            {
                return BadRequest("Failed to delete transaction with id " + id);
            }

            return Ok(id);
        }
        [Authorize]
        [HttpPost("test-token")]
        public IActionResult TestToken()
        {
            string userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            string email = User.FindFirstValue(ClaimTypes.Email);
            return Ok(new
            {
                Message = "You are authorized! 🔓",
                UserId = userId,
                Email = email
            });
        }
    }
}

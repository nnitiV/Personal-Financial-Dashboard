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

            Category category = await _categoryRepository.GetCategoryByIdAsync(transactionToUpdateDto.CategoryId.Value, user.Id);
            Wallet wallet = await _walletRepository.GetWalletByIdAsync(transactionToUpdateDto.WalletId.Value, user.Id);
            
            // Revert old transaction
            Transaction oldTransaction = await _transactionService.GetTransactionById(transactionToUpdateDto.Id, user.Id);
            Category oldCategory = transactionToUpdateDto.CategoryId == oldTransaction.CategoryId ? category : await _categoryRepository.GetCategoryByIdAsync(oldTransaction.CategoryId.Value, user.Id);
            Wallet oldWallet = transactionToUpdateDto.WalletId == oldTransaction.WalletId ? wallet : await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletId.Value, user.Id);
            Wallet oldWalletDestination = oldTransaction.WalletDestinationId == null ? null : await _walletRepository.GetWalletByIdAsync(oldTransaction.WalletDestinationId.Value, user.Id);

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

            Wallet walletDestination = transactionToUpdateDto.WalletDestinationId == null ? null : await _walletRepository.GetWalletByIdAsync(transactionToUpdateDto.WalletDestinationId.Value, user.Id);

            if (walletDestination != null)
            {
                wallet.Balance -= transactionToUpdateDto.Amount;
                walletDestination.Balance += transactionToUpdateDto.Amount;
            }
            else if (category.TransactionType == TransactionType.Expense)
            {
                wallet.Balance -= transactionToUpdateDto.Amount;
            }
            else
            {
                wallet.Balance += transactionToUpdateDto.Amount;
            }

            await _walletRepository.UpdateWalletAsync(wallet);
            if(walletDestination != null)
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

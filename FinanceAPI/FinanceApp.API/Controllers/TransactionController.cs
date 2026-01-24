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
            if(transactionToUpdateDto == null)
            {
                return BadRequest("Please, provide a valid transaction.");
            }
            if (transactionToUpdateDto.CategoryId == null || transactionToUpdateDto.WalletId == null)
            {
                return BadRequest("Category ID & Wallet ID are required.");
            }
            string userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                return Unauthorized("User not found.");
            }

            var (success, message) = await _transactionService.UpdateTransactionAsync(transactionToUpdateDto, userId);
            if (!success)
            {
                return BadRequest(message);
            }

            return Ok(message);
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
            Transaction transaction = await _transactionService.GetTransactionById(id, user.Id);
            
            var (success, message) = await _transactionService.DeleteTransactionById(user.Id, transaction);
            if (!success)
            {
                return BadRequest(message);
            }

            return Ok(message);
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


using FinanceApp.Application.Dto;
using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
using FinanceApp.Infrastructure.Repositories;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace FinanceApp.API.Controllers
{
    [ApiController]
    [Route("api/wallets")]
    public class WalletController : ControllerBase
    {
        private readonly IWalletRepository _walletRepository;
        private readonly UserManager<User> _userManager;
        public WalletController(IWalletRepository walletRepository, UserManager<User> userManager)
        {
            _walletRepository = walletRepository;
            _userManager = userManager;
        }
        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetMyWallets()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var wallets = await _walletRepository.GetAllWalletsAsync(userId);
            return Ok(wallets);
        }
        [Authorize]
        [HttpPost]
        public async Task<IActionResult> CreateWallet([FromBody] WalletRequestDto walletDto)
        {
            User user = await _userManager.FindByIdAsync(User.FindFirstValue(ClaimTypes.NameIdentifier));
            Wallet wallet = new Wallet
            {
                Name = walletDto.Name,
                Balance = walletDto.InitialBalance,
                UserId = user.Id,
                User = user
            };
            await _walletRepository.AddWalletAsync(wallet);
            return Ok(wallet);
        }
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteWalet(int id) {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            await _walletRepository.DeleteWalletByIdAsync(id, userId);
            return Ok();
        }
    }
}

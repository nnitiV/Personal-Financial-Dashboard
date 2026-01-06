using FinanceApp.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Application.Interfaces
{
    public interface IWalletRepository
    {
        // Define methods for wallet repository
        Task<List<Wallet>> GetAllWalletsAsync(string userId);
        Task<Wallet> GetWalletByIdAsync(int walletId, string userId);
        Task<Wallet> GetWalletDestinationByIdAsync(int walletId);
        Task AddWalletAsync(Wallet wallet);
        Task UpdateWalletAsync(Wallet wallet);
        Task DeleteWalletByIdAsync(int walletId, string userid);
    }
}

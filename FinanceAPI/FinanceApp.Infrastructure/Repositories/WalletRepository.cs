using FinanceApp.Application.Interfaces;
using FinanceApp.Domain.Entities;
using FinanceApp.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Infrastructure.Repositories
{
    public class WalletRepository : IWalletRepository
    {
        private readonly AppDbContext _context;
        public WalletRepository(AppDbContext context)
        {
            _context = context;
        }
        public async Task AddWalletAsync(Wallet wallet)
        {
            await _context.Wallets.AddAsync(wallet);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteWalletByIdAsync(int walletId, string userid)
        {
            await _context.Wallets
                .Where(w => w.Id == walletId && w.UserId == userid)
                .ExecuteDeleteAsync();
        }

        public async Task<List<Wallet>> GetAllWalletsAsync(string userId)
        {
            return await _context.Wallets.Where(w => w.UserId == userId).ToListAsync();
        }

        public async Task<Wallet> GetWalletByIdAsync(int walletId, string userId)
        {
            return await _context.Wallets.FirstOrDefaultAsync(w => w.Id == walletId && w.UserId == userId);
        }

        public Task<Wallet> GetWalletDestinationByIdAsync(int walletId)
        {
            return _context.Wallets.FirstOrDefaultAsync(w => w.Id == walletId);
        }

        public async Task UpdateWalletAsync(Wallet wallet)
        {
            await _context.Wallets.Where(w => w.Id == wallet.Id).ExecuteUpdateAsync(w => w
                .SetProperty(p => p.Name, wallet.Name)
                .SetProperty(p => p.Balance, wallet.Balance)
            );
        }
    }
}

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

        public async Task DeleteWalletByIdAsync(int walletId, string userId)
        {
            // 1. PRESERVE HISTORY: Transfers where this wallet was the SENDER
            // We detach the wallet by setting WalletId to NULL, keeping the record for the destination wallet.
            await _context.Transactions
                .Where(t => t.WalletId == walletId && t.UserId == userId && t.WalletDestinationId != null && t.WalletDestinationId != 0)
                .ExecuteUpdateAsync(s => s.SetProperty(t => t.WalletId, (int?)null));

            // 2. PRESERVE HISTORY: Transfers where this wallet was the RECEIVER
            // We detach the wallet by setting DestinationId to NULL, keeping the record for the sender wallet.
            await _context.Transactions
                .Where(t => t.WalletDestinationId == walletId && t.UserId == userId)
                .ExecuteUpdateAsync(s => s.SetProperty(t => t.WalletDestinationId, (int?)null));

            // 3. CLEANUP: Standard Income/Expenses (Solo transactions)
            // Since these have no other wallet involved, we can safely delete them.
            await _context.Transactions
                .Where(t => t.WalletId == walletId && t.UserId == userId)
                .ExecuteDeleteAsync();

            // 4. FINALLY: Delete the Wallet itself
            await _context.Wallets
                .Where(w => w.Id == walletId && w.UserId == userId)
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

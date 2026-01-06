using FinanceApp.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace FinanceApp.Domain.Entities
{
    // This one will represent individual transactions made by the user.
    public class Transaction : BaseEntity
    {
        public int? CategoryId { get; set; }
        public Category Category { get; set; }  
        public decimal Amount { get; set; }
        public string UserId { get; set; }
        public User User { get; set; }
        public DateTime Date { get; set; }
        public int? WalletId { get; set; }
        public Wallet Wallet { get; set; }
        public int? WalletDestinationId { get; set; } = 0;
    }
}

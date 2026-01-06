using FinanceApp.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace FinanceApp.Domain.Entities
{
    // This one will be: Bank Account, Cash, etc.
    public class Wallet : BaseEntity
    {
        public string Name { get; set; }
        public decimal Balance { get; set; }
        public string UserId { get; set; }
        public User User { get; set; }
    }
}

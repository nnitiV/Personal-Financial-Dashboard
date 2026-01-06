using FinanceApp.Domain.Common;
using FinanceApp.Domain.Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace FinanceApp.Domain.Entities
{
    // This one will be: Food, Rent, Salary, etc.
    public class Category : BaseEntity
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public string UserId { get; set; }
        public User User { get; set; }
        public TransactionType TransactionType { get; set; }
    }
}

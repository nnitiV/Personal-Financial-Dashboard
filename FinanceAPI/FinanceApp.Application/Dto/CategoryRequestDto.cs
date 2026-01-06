using FinanceApp.Domain.Enum;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Application.Dto
{
    public class CategoryRequestDto
    {
        public string Name { get; set; }
        public string Description { get; set; }
        public TransactionType TransactionType { get; set; }
    }
}

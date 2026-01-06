using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Application.Dto
{
    public class WalletRequestDto
    {
        public string Name { get; set; }
        public decimal InitialBalance { get; set; }
    }
}

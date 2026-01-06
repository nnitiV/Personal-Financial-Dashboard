using FinanceApp.Domain.Common;
using Microsoft.AspNetCore.Identity;
using System;
using System.Collections.Generic;
using System.Text;

namespace FinanceApp.Domain.Entities
{
    public class User : IdentityUser
    {
        public string? ProfilePictureUrl { get; set; }
    }
}

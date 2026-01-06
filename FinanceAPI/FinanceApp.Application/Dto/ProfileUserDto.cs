using FinanceApp.Domain.Entities;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Application.Dto
{
    public class ProfileUserDto
    {
        public string Id { get; set; }
        public string Email { get; set; }
        public string Username { get; set; }
        public string ProfilePictureUrl { get; set; }
        public string PhoneNumber { get; set; }
        public ProfileUserDto(User user)
        {
            Id = user.Id;
            Username = user.UserName;
            Email = user.Email;
            ProfilePictureUrl = user.ProfilePictureUrl;
            PhoneNumber = user.PhoneNumber;
        }
    }
}

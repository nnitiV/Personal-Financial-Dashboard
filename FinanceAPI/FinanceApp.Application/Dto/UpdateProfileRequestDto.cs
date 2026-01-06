using Microsoft.AspNetCore.Http; 

namespace FinanceApp.Application.Dto
{
    public class UpdateProfileRequestDto
    {
        public string? Username { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public IFormFile? ProfilePicture { get; set; }
    }
}

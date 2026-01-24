using FinanceApp.Application.Dto;
using FinanceApp.Application.Services;
using FinanceApp.Domain.Dto;
using FinanceApp.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace FinanceApp.API.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly ITokenService _tokenService;
        public AuthController(UserManager<User> userManager, ITokenService tokenService)
        {
            _userManager = userManager;
            _tokenService = tokenService;
        }
        private async Task<User?> GetUserByEmail([FromQuery] string email)
        {
            return await _userManager.Users.FirstOrDefaultAsync(u => u.Email == email);
            
        }
        [HttpPost]
        [Route("register")]
        public async Task<IActionResult> RegisterUser([FromBody] RegisterRequestDto request)
        {
            var userFound = await GetUserByEmail(request.Email);
            if (userFound != null)
            {
                return BadRequest("Email is already in use.");
            }

            if (request.Password != request.ConfirmPassword)
            {
                return BadRequest("Passwords do not match.");
            }

            IdentityResult result = await _userManager.CreateAsync(new User
            {
                UserName = request.UserName,
                Email = request.Email
            }, request.Password);
            
            User? user = await _userManager.FindByEmailAsync(request.Email);

            AuthResponseDto userDto = new AuthResponseDto(user);

            return Ok(userDto);
        }
        
        [HttpPost]
        [Route("login")]
        public async Task<IActionResult> LoginUser([FromBody] LoginRequestDto request)
        {
            User user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null || !await _userManager.CheckPasswordAsync(user, request.Password))
            {
                return Unauthorized("Invalid email or password.");
            }

            DateTime expiration = request.RememberMe ? DateTime.UtcNow.AddDays(30) : DateTime.UtcNow.AddHours(1);

            AuthResponseDto userDto = new AuthResponseDto(user);
            
            string token = _tokenService.GenerateToken(user, expiration);

            CookieOptions cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Expires = expiration,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Strict
            };

            if (request.RememberMe)
            {
                cookieOptions.Expires = expiration;
            } else
            {
                cookieOptions.Expires = null; 
            }

            Response.Cookies.Append("token", token, cookieOptions);

            userDto.Token = token;
                        
            return Ok(userDto);
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized("User is not authenticated.");

            // 1. Get the Fresh User Data from DB (Has the new Picture)
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound("User not found.");

            // 2. Calculate the Expiration based on the CURRENT Token

            DateTime tokenExpiration = DateTime.UtcNow.AddHours(1); // Default fallback

            // The "exp" claim is automatically added by ASP.NET Identity when parsing the token
            var expClaim = User.FindFirst("exp");

            if (expClaim != null && long.TryParse(expClaim.Value, out long expSeconds))
            {
                // Convert Unix Seconds (JWT standard) to C# DateTime
                tokenExpiration = DateTimeOffset.FromUnixTimeSeconds(expSeconds).UtcDateTime;
            }

            // 3. Generate a NEW Token using the FRESH User data + OLD Expiration
            // This new token will have the new Profile Picture URL inside it!
            string newToken = _tokenService.GenerateToken(user, tokenExpiration);

            // 4. Return both the User Data AND the New Token
            ProfileUserDto userDto = new ProfileUserDto(user);

            return Ok(new
            {
                user = userDto,
                token = newToken
            });
        }

        [Authorize]
        [HttpPut("update-profile")]
        public async Task<IActionResult> UpdateProfile([FromForm] UpdateProfileRequestDto request)
        {
            var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            if (userId == null) return Unauthorized("User is not authenticated.");

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound("User not found.");

            // Update Text Fields
            if (!string.IsNullOrEmpty(request.Username)) user.UserName = request.Username;
            if (!string.IsNullOrEmpty(request.Email)) user.Email = request.Email;
            if (!string.IsNullOrEmpty(request.PhoneNumber)) user.PhoneNumber = request.PhoneNumber;

            // HANDLE IMAGE (Save to Disk, Store URL)
            if (request.ProfilePicture != null)
            {
                if (request.ProfilePicture.Length > 5 * 1024 * 1024)
                { 
                    return BadRequest("File size exceeds 5MB limit.");
                }

                var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
                var extension = Path.GetExtension(request.ProfilePicture.FileName).ToLowerInvariant();

                if (!allowedExtensions.Contains(extension)) { 
                    return BadRequest("Invalid file type. Only JPG, PNG, and GIF are allowed.");
                }

                // 1. Create a unique filename
                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(request.ProfilePicture.FileName);

                // 2. Define where to save it (wwwroot/uploads)
                var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);
                var filePath = Path.Combine(folderPath, fileName);

                // 3. Save the actual file to the hard drive
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await request.ProfilePicture.CopyToAsync(stream);
                }

                // 4. Update the User's URL property with the web link
                // This assumes your API is running at localhost:port
                var baseUrl = $"{Request.Scheme}://{Request.Host}";
                user.ProfilePictureUrl = $"{baseUrl}/uploads/{fileName}";
            }
            var result = await _userManager.UpdateAsync(user);

            if (!result.Succeeded)
            {
                // Join all error messages into one string
                var errorMessages = string.Join(", ", result.Errors.Select(e => e.Description));

                // Return the specific reason (e.g., "Username 'My Name' is invalid")
                return BadRequest(errorMessages);
            }

            // Return the new URL so the Frontend can update the avatar immediately
            return Ok(new { message = "Profile updated", newImageUrl = user.ProfilePictureUrl });
        }
    }
}

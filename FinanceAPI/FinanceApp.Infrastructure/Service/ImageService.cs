using FinanceApp.Application.Interfaces;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Infrastructure.Service
{
    public class ImageService: IImageService
    {
        public ImageService() { }

        
        public async Task<(bool IsSuccess, string Message)> UploadImageAsync(IFormFile file, string baseUrl)
        {
            if (file.Length > 5 * 1024 * 1024)
            {
                return (false, "File size exceeds 5MB limit.");
            }

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };
            var extension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
            {
                return (false, "Invalid file type. Only JPG, PNG, and GIF are allowed.");
            }

            // 1. Create a unique filename
            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);

            // 2. Define where to save it (wwwroot/uploads)
            var folderPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);
            var filePath = Path.Combine(folderPath, fileName);

            // 3. Save the actual file to the hard drive
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // 4. Update the User's URL property with the web link
            // This assumes your API is running at localhost:port
            
            return (true, $"{baseUrl}/uploads/{fileName}");
        }
    }
}

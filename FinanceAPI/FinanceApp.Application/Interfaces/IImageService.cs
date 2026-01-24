using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace FinanceApp.Application.Interfaces
{
    public interface IImageService
    {
        Task<(bool IsSuccess, string Message)> UploadImageAsync(IFormFile file, string baseUrl);
    }
}

using HealthCareAPI.Data;
using HealthCareAPI.DTOs;
using HealthCareAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HealthCareAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _db;
        public AuthController(AppDbContext db) => _db = db;

        // ── Patient Register ──────────────────────────────────────────
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req)
        {
            if (await _db.Users.AnyAsync(u => u.Email == req.Email))
                return BadRequest(ApiResponse<string>.Fail("Email already registered."));

            var user = new User
            {
                Name     = req.Name,
                Email    = req.Email,
                Password = req.Password,
                Phone    = req.Phone
            };
            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<object>.Ok(new { user.Id, user.Name, user.Email, Role = "Patient" },
                "Registration successful."));
        }

        // ── Patient Login ─────────────────────────────────────────────
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {
            var user = await _db.Users
                .FirstOrDefaultAsync(u => u.Email == req.Email && u.Password == req.Password);

            if (user == null)
                return Unauthorized(ApiResponse<string>.Fail("Invalid email or password."));

            return Ok(ApiResponse<object>.Ok(
                new { user.Id, user.Name, user.Email, user.Phone, Role = "Patient" },
                "Login successful."));
        }

        // ── Admin Login ───────────────────────────────────────────────
        [HttpPost("admin/login")]
        public async Task<IActionResult> AdminLogin([FromBody] AdminLoginRequest req)
        {
            var admin = await _db.Admins
                .FirstOrDefaultAsync(a => a.Username == req.Username && a.Password == req.Password);

            if (admin == null)
                return Unauthorized(ApiResponse<string>.Fail("Invalid admin credentials."));

            return Ok(ApiResponse<object>.Ok(
                new { admin.Id, admin.Username, Role = "Admin" },
                "Admin login successful."));
        }

        // ── Doctor Login ──────────────────────────────────────────────
        [HttpPost("doctor/login")]
        public async Task<IActionResult> DoctorLogin([FromBody] DoctorLoginRequest req)
        {
            var doctor = await _db.Doctors
                .FirstOrDefaultAsync(d => d.Email == req.Email && d.Password == req.Password);

            if (doctor == null)
                return Unauthorized(ApiResponse<string>.Fail("Invalid doctor credentials."));

            return Ok(ApiResponse<object>.Ok(
                new { doctor.Id, doctor.Name, doctor.Email, doctor.Specialist, Role = "Doctor" },
                "Doctor login successful."));
        }
    }
}

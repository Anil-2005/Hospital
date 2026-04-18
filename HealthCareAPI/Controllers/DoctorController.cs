using HealthCareAPI.Data;
using HealthCareAPI.DTOs;
using HealthCareAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HealthCareAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DoctorController : ControllerBase
    {
        private readonly AppDbContext _db;
        public DoctorController(AppDbContext db) => _db = db;

        // ── Admin: Add Doctor ─────────────────────────────────────────
        [HttpPost]
        public async Task<IActionResult> AddDoctor([FromBody] AddDoctorRequest req)
        {
            if (await _db.Doctors.AnyAsync(d => d.Email == req.Email))
                return BadRequest(ApiResponse<string>.Fail("A doctor with this email already exists."));

            var doctor = new Doctor
            {
                Name       = req.Name,
                Specialist = req.Specialist,
                Phone      = req.Phone,
                Email      = req.Email,
                Password   = req.Password
            };
            _db.Doctors.Add(doctor);
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<DoctorResponse>.Ok(MapDoctor(doctor), "Doctor added successfully."));
        }

        // ── Get All Doctors (for dropdown) ───────────────────────────
        [HttpGet]
        public async Task<IActionResult> GetAllDoctors()
        {
            var doctors = await _db.Doctors
                .Select(d => MapDoctor(d))
                .ToListAsync();

            return Ok(ApiResponse<List<DoctorResponse>>.Ok(doctors));
        }

        // ── Get Doctor by Id ─────────────────────────────────────────
        [HttpGet("{id}")]
        public async Task<IActionResult> GetDoctor(int id)
        {
            var doctor = await _db.Doctors.FindAsync(id);
            if (doctor == null)
                return NotFound(ApiResponse<string>.Fail("Doctor not found."));

            return Ok(ApiResponse<DoctorResponse>.Ok(MapDoctor(doctor)));
        }

        // ── Admin: Soft-Delete Doctor ────────────────────────────────
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDoctor(int id)
        {
            var doctor = await _db.Doctors.FindAsync(id);
            if (doctor == null)
                return NotFound(ApiResponse<string>.Fail("Doctor not found."));

            doctor.IsDeleted = true;
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<string>.Ok("Doctor removed.", "Doctor deleted successfully."));
        }

        // ── Admin: Update Doctor ─────────────────────────────────────
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDoctor(int id, [FromBody] AddDoctorRequest req)
        {
            var doctor = await _db.Doctors.FindAsync(id);
            if (doctor == null)
                return NotFound(ApiResponse<string>.Fail("Doctor not found."));

            doctor.Name       = req.Name;
            doctor.Specialist = req.Specialist;
            doctor.Phone      = req.Phone;
            doctor.Email      = req.Email;
            if (!string.IsNullOrWhiteSpace(req.Password))
                doctor.Password = req.Password;

            await _db.SaveChangesAsync();
            return Ok(ApiResponse<DoctorResponse>.Ok(MapDoctor(doctor), "Doctor updated successfully."));
        }

        // ── Helper ───────────────────────────────────────────────────
        private static DoctorResponse MapDoctor(Doctor d) => new()
        {
            Id         = d.Id,
            Name       = d.Name,
            Specialist = d.Specialist,
            Phone      = d.Phone,
            Email      = d.Email,
            CreatedAt  = d.CreatedAt
        };
    }
}

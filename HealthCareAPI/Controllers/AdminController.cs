using HealthCareAPI.Data;
using HealthCareAPI.DTOs;
using HealthCareAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HealthCareAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly AppDbContext _db;
        public AdminController(AppDbContext db) => _db = db;

        // ── Dashboard Stats ───────────────────────────────────────────
        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboard()
        {
            var totalDoctors      = await _db.Doctors.CountAsync();
            var totalPatients     = await _db.Users.CountAsync();
            var totalAppointments = await _db.Appointments.CountAsync();
            var pending           = await _db.Appointments.CountAsync(a => a.Status == AppointmentStatus.Pending);
            var inProgress        = await _db.Appointments.CountAsync(a => a.Status == AppointmentStatus.InProgress);
            var completed         = await _db.Appointments.CountAsync(a => a.Status == AppointmentStatus.Completed);

            var dashboard = new AdminDashboardResponse
            {
                TotalDoctors            = totalDoctors,
                TotalPatients           = totalPatients,
                TotalAppointments       = totalAppointments,
                PendingAppointments     = pending,
                InProgressAppointments  = inProgress,
                CompletedAppointments   = completed
            };

            return Ok(ApiResponse<AdminDashboardResponse>.Ok(dashboard));
        }

        // ── List All Patients ─────────────────────────────────────────
        [HttpGet("patients")]
        public async Task<IActionResult> GetAllPatients()
        {
            var patients = await _db.Users
                .Select(u => new
                {
                    u.Id,
                    u.Name,
                    u.Email,
                    u.Phone,
                    u.CreatedAt
                })
                .ToListAsync();

            return Ok(ApiResponse<object>.Ok(patients));
        }

        // ── Soft Delete Patient ───────────────────────────────────────
        [HttpDelete("patients/{id}")]
        public async Task<IActionResult> DeletePatient(int id)
        {
            var user = await _db.Users.FindAsync(id);
            if (user == null)
                return NotFound(ApiResponse<string>.Fail("Patient not found."));

            user.IsDeleted = true;
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<string>.Ok("Deleted", "Patient soft-deleted successfully."));
        }
    }
}

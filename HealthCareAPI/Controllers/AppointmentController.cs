using HealthCareAPI.Data;
using HealthCareAPI.DTOs;
using HealthCareAPI.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HealthCareAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppointmentController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly HealthCareAPI.Services.IEmailService _emailService;

        public AppointmentController(AppDbContext db, HealthCareAPI.Services.IEmailService emailService)
        {
            _db = db;
            _emailService = emailService;
        }

        // ── Patient: Book Appointment ─────────────────────────────────
        [HttpPost]
        public async Task<IActionResult> BookAppointment([FromBody] BookAppointmentRequest req)
        {
            var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == req.UserId);
            var doctor = await _db.Doctors.FirstOrDefaultAsync(d => d.Id == req.DoctorId);

            if (user == null) return BadRequest(ApiResponse<string>.Fail("Patient not found."));
            if (doctor == null) return BadRequest(ApiResponse<string>.Fail("Doctor not found."));

            var appointment = new Appointment
            {
                UserId          = req.UserId,
                DoctorId        = req.DoctorId,
                PatientName     = req.PatientName,
                PatientAge      = req.PatientAge,
                PatientGender   = req.PatientGender,
                Notes           = req.Notes,
                AppointmentDate = req.AppointmentDate,
                Status          = AppointmentStatus.Pending
            };

            _db.Appointments.Add(appointment);
            await _db.SaveChangesAsync();

            // Send Email Confirmation
            if (!string.IsNullOrEmpty(user.Email))
            {
                // Non-blocking fire and forget email send to avoid slowing down API response
                _ = _emailService.SendAppointmentConfirmationAsync(user.Email, req.PatientName, doctor.Name, req.AppointmentDate);
            }

            // Reload with navigation props
            await _db.Entry(appointment).Reference(a => a.User).LoadAsync();
            await _db.Entry(appointment).Reference(a => a.Doctor).LoadAsync();

            return Ok(ApiResponse<AppointmentResponse>.Ok(MapAppointment(appointment),
                "Appointment booked successfully."));
        }

        // ── Patient: Get My Appointments ──────────────────────────────
        [HttpGet("patient/{userId}")]
        public async Task<IActionResult> GetPatientAppointments(int userId)
        {
            var list = await _db.Appointments
                .Include(a => a.User)
                .Include(a => a.Doctor)
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => MapAppointment(a))
                .ToListAsync();

            return Ok(ApiResponse<List<AppointmentResponse>>.Ok(list));
        }

        // ── Doctor: Get My Appointments ───────────────────────────────
        [HttpGet("doctor/{doctorId}")]
        public async Task<IActionResult> GetDoctorAppointments(int doctorId)
        {
            var list = await _db.Appointments
                .Include(a => a.User)
                .Include(a => a.Doctor)
                .Where(a => a.DoctorId == doctorId)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => MapAppointment(a))
                .ToListAsync();

            return Ok(ApiResponse<List<AppointmentResponse>>.Ok(list));
        }

        // ── Doctor: Update Appointment Status ─────────────────────────
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateAppointmentStatusRequest req)
        {
            var appointment = await _db.Appointments
                .Include(a => a.User)
                .Include(a => a.Doctor)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (appointment == null)
                return NotFound(ApiResponse<string>.Fail("Appointment not found."));

            if (!Enum.IsDefined(typeof(AppointmentStatus), req.Status))
                return BadRequest(ApiResponse<string>.Fail("Invalid status value. Use 0=Pending, 1=InProgress, 2=Completed."));

            appointment.Status = (AppointmentStatus)req.Status;
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<AppointmentResponse>.Ok(MapAppointment(appointment),
                "Appointment status updated."));
        }

        // ── Admin: Get All Appointments ───────────────────────────────
        [HttpGet("all")]
        public async Task<IActionResult> GetAllAppointments()
        {
            var list = await _db.Appointments
                .Include(a => a.User)
                .Include(a => a.Doctor)
                .OrderByDescending(a => a.CreatedAt)
                .Select(a => MapAppointment(a))
                .ToListAsync();

            return Ok(ApiResponse<List<AppointmentResponse>>.Ok(list));
        }

        // ── Soft Delete Appointment ───────────────────────────────────
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteAppointment(int id)
        {
            var appointment = await _db.Appointments.FindAsync(id);
            if (appointment == null)
                return NotFound(ApiResponse<string>.Fail("Appointment not found."));

            appointment.IsDeleted = true;
            await _db.SaveChangesAsync();

            return Ok(ApiResponse<string>.Ok("Deleted", "Appointment deleted successfully."));
        }

        // ── Helper ────────────────────────────────────────────────────
        private static AppointmentResponse MapAppointment(Appointment a) => new()
        {
            Id               = a.Id,
            UserId           = a.UserId,
            PatientUserName  = a.User?.Name ?? string.Empty,
            DoctorId         = a.DoctorId,
            DoctorName       = a.Doctor?.Name ?? string.Empty,
            DoctorSpecialist = a.Doctor?.Specialist ?? string.Empty,
            PatientName      = a.PatientName,
            PatientAge       = a.PatientAge,
            PatientGender    = a.PatientGender,
            Notes            = a.Notes,
            Status           = a.Status.ToString(),
            CreatedAt        = a.CreatedAt,
            AppointmentDate  = a.AppointmentDate
        };
    }
}

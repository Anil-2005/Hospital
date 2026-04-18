namespace HealthCareAPI.DTOs
{
    // ──────────────── AUTH ────────────────
    public class RegisterRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
    }

    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class AdminLoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class DoctorLoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    // ──────────────── DOCTOR ────────────────
    public class AddDoctorRequest
    {
        public string Name { get; set; } = string.Empty;
        public string Specialist { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class DoctorResponse
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Specialist { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    // ──────────────── APPOINTMENT ────────────────
    public class BookAppointmentRequest
    {
        public int UserId { get; set; }
        public int DoctorId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public int PatientAge { get; set; }
        public string PatientGender { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public DateTime? AppointmentDate { get; set; }
    }

    public class UpdateAppointmentStatusRequest
    {
        public int Status { get; set; }  // 0=Pending, 1=InProgress, 2=Completed
    }

    public class AppointmentResponse
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string PatientUserName { get; set; } = string.Empty;
        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public string DoctorSpecialist { get; set; } = string.Empty;
        public string PatientName { get; set; } = string.Empty;
        public int PatientAge { get; set; }
        public string PatientGender { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime? AppointmentDate { get; set; }
    }

    // ──────────────── ADMIN DASHBOARD ────────────────
    public class AdminDashboardResponse
    {
        public int TotalDoctors { get; set; }
        public int TotalPatients { get; set; }
        public int TotalAppointments { get; set; }
        public int PendingAppointments { get; set; }
        public int InProgressAppointments { get; set; }
        public int CompletedAppointments { get; set; }
    }

    // ──────────────── GENERIC RESPONSE ────────────────
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public T? Data { get; set; }

        public static ApiResponse<T> Ok(T data, string message = "Success") =>
            new() { Success = true, Message = message, Data = data };

        public static ApiResponse<T> Fail(string message) =>
            new() { Success = false, Message = message, Data = default };
    }
}

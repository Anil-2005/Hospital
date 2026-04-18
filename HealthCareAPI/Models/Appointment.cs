namespace HealthCareAPI.Models
{
    public enum AppointmentStatus
    {
        Pending = 0,
        InProgress = 1,
        Completed = 2
    }

    public class Appointment
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        public User? User { get; set; }

        public int DoctorId { get; set; }
        public Doctor? Doctor { get; set; }

        public string PatientName { get; set; } = string.Empty;
        public int PatientAge { get; set; }
        public string PatientGender { get; set; } = string.Empty;
        public string Notes { get; set; } = string.Empty;

        public AppointmentStatus Status { get; set; } = AppointmentStatus.Pending;
        public bool IsReminderSent { get; set; } = false;
        public bool IsDeleted { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public DateTime? AppointmentDate { get; set; }
    }
}

using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;

namespace HealthCareAPI.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string body);
        Task SendAppointmentConfirmationAsync(string email, string patientName, string doctorName, DateTime? date);
        Task SendAppointmentReminderAsync(string email, string patientName, string doctorName, DateTime? date);
    }

    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            var server = _config["SmtpSettings:Server"];
            var port = int.Parse(_config["SmtpSettings:Port"] ?? "587");
            var senderName = _config["SmtpSettings:SenderName"];
            var senderEmail = _config["SmtpSettings:SenderEmail"];
            var username = _config["SmtpSettings:Username"];
            var password = _config["SmtpSettings:Password"];

            // For testing: If not configured, just log to console or return.
            if (string.IsNullOrEmpty(server) || string.IsNullOrEmpty(senderEmail))
                return;

            using var client = new SmtpClient(server, port)
            {
                Credentials = new NetworkCredential(username, password),
                EnableSsl = true
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(senderEmail, senderName),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            
            mailMessage.To.Add(toEmail);

            try
            {
                await client.SendMailAsync(mailMessage);
            }
            catch (Exception ex)
            {
                // Log exception in a real scenario
                Console.WriteLine($"Error sending email to {toEmail}: {ex.Message}");
            }
        }

        public async Task SendAppointmentConfirmationAsync(string email, string patientName, string doctorName, DateTime? date)
        {
            var dateStr = date?.ToString("dd MMM yyyy, hh:mm tt") ?? "TBD";
            var subject = "Appointment Confirmation - HealthCare Plus";
            var body = $@"
                <h2>Appointment Confirmed!</h2>
                <p>Hello {patientName},</p>
                <p>Your appointment has been successfully booked.</p>
                <ul>
                    <li><strong>Doctor:</strong> Dr. {doctorName}</li>
                    <li><strong>Date & Time:</strong> {dateStr}</li>
                </ul>
                <p>Thank you for choosing HealthCare Plus.</p>";

            await SendEmailAsync(email, subject, body);
        }

        public async Task SendAppointmentReminderAsync(string email, string patientName, string doctorName, DateTime? date)
        {
            var dateStr = date?.ToString("dd MMM yyyy, hh:mm tt") ?? "TBD";
            var subject = "Appointment Reminder - HealthCare Plus";
            var body = $@"
                <h2>Upcoming Appointment Reminder</h2>
                <p>Hello {patientName},</p>
                <p>This is a gentle reminder for your upcoming appointment tomorrow.</p>
                <ul>
                    <li><strong>Doctor:</strong> Dr. {doctorName}</li>
                    <li><strong>Date & Time:</strong> {dateStr}</li>
                </ul>
                <p>Please arrive 10 minutes early. See you soon!</p>";

            await SendEmailAsync(email, subject, body);
        }
    }
}

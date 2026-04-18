using Microsoft.EntityFrameworkCore;
using HealthCareAPI.Data;
using HealthCareAPI.Models;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace HealthCareAPI.Services
{
    public class AppointmentReminderService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<AppointmentReminderService> _logger;

        public AppointmentReminderService(IServiceProvider serviceProvider, ILogger<AppointmentReminderService> logger)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Appointment Reminder Background Service is starting.");

            // Run loop every 1 hour (or specific interval)
            while (!stoppingToken.IsCancellationRequested)
            {
                await CheckAndSendRemindersAsync();
                
                // Wait for 1 hour before checking again
                // For testing purposes, you could change this to Task.Delay(TimeSpan.FromMinutes(1), stoppingToken)
                await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
            }
        }

        private async Task CheckAndSendRemindersAsync()
        {
            try
            {
                // Create a new scope to resolve scoped services like DbContext and EmailService
                using var scope = _serviceProvider.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();

                var now = DateTime.Now;
                var oneDayFromNow = now.AddHours(24);

                // Find appointments that are: 
                // 1. Pending or InProgress
                // 2. scheduled within the next 24 hours
                // 3. haven't had a reminder sent yet
                var upcomingAppointments = await db.Appointments
                    .Include(a => a.User)
                    .Include(a => a.Doctor)
                    .Where(a => a.AppointmentDate.HasValue &&
                                a.AppointmentDate.Value > now &&
                                a.AppointmentDate.Value <= oneDayFromNow &&
                                !a.IsReminderSent &&
                                a.Status != AppointmentStatus.Completed &&
                                !a.IsDeleted)
                    .ToListAsync();

                foreach (var appointment in upcomingAppointments)
                {
                    if (appointment.User != null && !string.IsNullOrEmpty(appointment.User.Email))
                    {
                        var doctorName = appointment.Doctor != null ? appointment.Doctor.Name : "Assigned Doctor";
                        
                        await emailService.SendAppointmentReminderAsync(
                            appointment.User.Email,
                            appointment.PatientName,
                            doctorName,
                            appointment.AppointmentDate);
                        
                        appointment.IsReminderSent = true;
                    }
                }

                if (upcomingAppointments.Any())
                {
                    db.Appointments.UpdateRange(upcomingAppointments);
                    await db.SaveChangesAsync();
                    _logger.LogInformation($"Sent {upcomingAppointments.Count} appointment reminders.");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error occurred while checking for appointment reminders.");
            }
        }
    }
}

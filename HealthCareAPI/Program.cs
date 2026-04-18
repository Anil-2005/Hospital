using HealthCareAPI.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// ── Services ──────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddScoped<HealthCareAPI.Services.IEmailService, HealthCareAPI.Services.EmailService>();
builder.Services.AddHostedService<HealthCareAPI.Services.AppointmentReminderService>();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new()
    {
        Title       = "HealthCare API",
        Version     = "v1",
        Description = "Patient Registration, Appointment Booking, Doctor Management & Admin Dashboard"
    });
});

// ── EF Core / SQL Server ───────────────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── CORS (allow all origins for local frontend) ────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

var app = builder.Build();

// ── Middleware ─────────────────────────────────────────────────────────
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "HealthCare API v1");
    c.RoutePrefix = string.Empty; // swagger at root "/"
});

app.UseCors("AllowAll");
app.UseAuthorization();
app.MapControllers();

app.Run();

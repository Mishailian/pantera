using Pantera.Api.Hubs;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddSignalR();

var app = builder.Build();

app.UseExceptionHandler();

app.MapGet(
    "/health",
    () =>
        Results.Ok(
            new
            {
                status = "healthy",
                service = "pantera",
                version = "2.0",
            }
        )
);

app.MapHub<NotificationHub>("/hubs/notifications");

app.Run();

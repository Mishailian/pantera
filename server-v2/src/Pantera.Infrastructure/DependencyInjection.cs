using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Pantera.Infrastructure.Persistence.Identity;

namespace Pantera.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddPanteraInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration
    )
    {
        var connectionString = configuration.GetConnectionString("PostgreSQL");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            // До появления базы приложение может запускаться
            // без зарегистрированного DbContext.
            return services;
        }

        services.AddDbContext<IdentityDbContext>(options =>
        {
            options.UseNpgsql(connectionString);
        });

        return services;
    }
}

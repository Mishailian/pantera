using Microsoft.EntityFrameworkCore;
using Pantera.Modules.Identity.Domain.Entities;

namespace Pantera.Infrastructure.Persistence.Identity;

public sealed class IdentityDbContext(DbContextOptions<IdentityDbContext> options)
    : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Permission> Permissions => Set<Permission>();

    public DbSet<RoleChangeRequest> RoleChangeRequests => Set<RoleChangeRequest>();

    public DbSet<UserProfileHistory> UserProfileHistory => Set<UserProfileHistory>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(
            typeof(IdentityDbContext).Assembly,
            type => type.Namespace == "Pantera.Infrastructure.Persistence.Identity.Configurations"
        );
    }
}

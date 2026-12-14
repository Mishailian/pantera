namespace Pantera.Modules.Identity.Domain.Entities;

public sealed class Permission
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string? Description { get; set; }
    public ICollection<Role> Roles { get; set; } = new List<Role>();
}

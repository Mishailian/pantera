namespace Pantera.Modules.Identity.Domain.Entities;

public sealed class RoleChangeRequest
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;
    public string RequestedRole { get; set; } = string.Empty;
    public string Status { get; set; } = "pending";
    public string RequestType { get; set; } = "role_change";
    public DateTime CreatedAt { get; set; }
    public int? ReviewedById { get; set; }
    public User? ReviewedBy { get; set; }
    public DateTime? ReviewedAt { get; set; }
}

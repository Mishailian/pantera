namespace Pantera.Modules.Identity.Domain.Entities;

public sealed class UserProfileHistory
{
    public int Id { get; set; }
    public int? TargetUserId { get; set; }
    public int? ChangedByUserId { get; set; }
    public string? ChangeType { get; set; }
    public string? ChangedByRole { get; set; }
    public string? OldFullName { get; set; }
    public string? NewFullName { get; set; }
    public string? OldRoleName { get; set; }
    public string? NewRoleName { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTime ChangedAt { get; set; }
}

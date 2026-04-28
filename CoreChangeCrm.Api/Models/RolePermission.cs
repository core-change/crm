namespace CoreChangeCrm.Api.Models;

public class RolePermission
{
    public Guid RoleId { get; set; }

    public Role Role { get; set; } = null!;

    public string Module { get; set; } = string.Empty;

    public bool View { get; set; }

    public bool Create { get; set; }

    public bool Edit { get; set; }

    public bool Delete { get; set; }
}

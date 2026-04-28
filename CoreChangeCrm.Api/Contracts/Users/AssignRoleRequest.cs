using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Users;

public class AssignRoleRequest
{
    [Required]
    public string RoleName { get; set; } = string.Empty;
}

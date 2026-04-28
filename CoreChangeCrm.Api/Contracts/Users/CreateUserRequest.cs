using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Users;

public class CreateUserRequest : IValidatableObject
{
    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;

    [Required]
    public string Role { get; set; } = string.Empty;

    [Required]
    public List<string> CompanyAccess { get; set; } = [];

    [Required]
    public string Status { get; set; } = "Active";

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Name))
        {
            yield return new ValidationResult("name is required.", [nameof(Name)]);
        }

        if (string.IsNullOrWhiteSpace(Password))
        {
            yield return new ValidationResult("password is required.", [nameof(Password)]);
        }

        if (string.IsNullOrWhiteSpace(Role))
        {
            yield return new ValidationResult("role is required.", [nameof(Role)]);
        }

        if (CompanyAccess.Count == 0 || CompanyAccess.All(string.IsNullOrWhiteSpace))
        {
            yield return new ValidationResult("companyAccess must contain at least one item.", [nameof(CompanyAccess)]);
        }

        if (!IsSupportedStatus(Status))
        {
            yield return new ValidationResult("status must be one of: Active, Inactive, Online, Offline, Busy.", [nameof(Status)]);
        }
    }

    private static bool IsSupportedStatus(string? value)
        => value is "Active" or "Inactive" or "Online" or "Offline" or "Busy";
}

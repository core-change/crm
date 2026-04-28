using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Companies;

public class CreateCompanyRequest : IValidatableObject
{
    [Required]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string Accent { get; set; } = "bg-slate-900";

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Name))
        {
            yield return new ValidationResult("name is required.", [nameof(Name)]);
        }

        if (!string.IsNullOrWhiteSpace(Accent) && Accent.Length > 100)
        {
            yield return new ValidationResult("accent must not exceed 100 characters.", [nameof(Accent)]);
        }
    }
}

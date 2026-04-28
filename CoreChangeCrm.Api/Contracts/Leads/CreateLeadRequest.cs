using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Leads;

public class CreateLeadRequest
{
    [Required]
    public string CompanyName { get; set; } = string.Empty;

    public string Contact { get; set; } = string.Empty;

    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Industry { get; set; } = string.Empty;

    [Required]
    public string Source { get; set; } = string.Empty;

    [Required]
    public string Stage { get; set; } = string.Empty;

    public decimal Value { get; set; }

    [Required]
    public string Company { get; set; } = string.Empty;

    public string Notes { get; set; } = string.Empty;

    public string CreatedBy { get; set; } = string.Empty;
}

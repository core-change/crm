using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Activities;

public class CreateActivityRequest
{
    public Guid? CompanyId { get; set; }

    public string Company { get; set; } = string.Empty;

    public Guid? LeadId { get; set; }

    public Guid? ProjectId { get; set; }

    public Guid? TaskId { get; set; }

    public Guid? CustomerId { get; set; }

    [Required]
    public string Title { get; set; } = string.Empty;

    [Required]
    public string Type { get; set; } = string.Empty;

    [Required]
    public string Priority { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    public DateTime DueDate { get; set; }

    public string Description { get; set; } = string.Empty;

    public string CreatedBy { get; set; } = string.Empty;
}

using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Tasks;

public class UpdateTaskRequest
{
    public Guid? ProjectId { get; set; }

    public Guid? CustomerId { get; set; }

    [Required]
    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Required]
    public string RelatedToType { get; set; } = string.Empty;

    [Required]
    public string RelatedToId { get; set; } = string.Empty;

    [Required]
    public string AssignedTo { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    public DateTime? DueDate { get; set; }

    public string CreatedBy { get; set; } = string.Empty;
}

using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Tickets;

public class UpdateTicketRequest
{
    public Guid CustomerId { get; set; }

    [Required]
    public string Subject { get; set; } = string.Empty;

    public string IssueType { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    [Required]
    public string Priority { get; set; } = string.Empty;

    [Required]
    public string Assignee { get; set; } = string.Empty;

    public DateTime? UpdatedAt { get; set; }

    public string CreatedBy { get; set; } = string.Empty;
}

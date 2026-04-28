using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Projects;

public class CreateProjectRequest
{
    [Required]
    public Guid CustomerId { get; set; }

    [Required]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Range(0, 100)]
    public int Progress { get; set; }

    public string Owner { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime DueDate { get; set; }

    [Required]
    public string Health { get; set; } = string.Empty;

    public List<string> UserIds { get; set; } = [];

    public List<ProjectTaskItemRequest> Tasks { get; set; } = [];

    public List<string> TicketIds { get; set; } = [];

    public List<ProjectActivityItemRequest> Activity { get; set; } = [];

    public string CreatedBy { get; set; } = string.Empty;
}

public class ProjectTaskItemRequest
{
    [Required]
    public string Id { get; set; } = string.Empty;

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    public string AssignedUserId { get; set; } = string.Empty;
}

public class ProjectActivityItemRequest
{
    [Required]
    public string Id { get; set; } = string.Empty;

    [Required]
    public string Action { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}

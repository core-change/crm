namespace CoreChangeCrm.Api.Models;

public class TaskItem
{
    public Guid Id { get; set; }

    public Guid CompanyId { get; set; }

    public Company Company { get; set; } = null!;

    public Guid? ProjectId { get; set; }

    public Project? Project { get; set; }

    public Guid? CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string RelatedToType { get; set; } = string.Empty;

    public string RelatedToId { get; set; } = string.Empty;

    public string AssignedTo { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public DateTime? DueDate { get; set; }

    public string CreatedBy { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime UpdatedAt { get; set; } = DateTime.Now;
}

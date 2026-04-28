namespace CoreChangeCrm.Api.Models;

public class Project
{
    public Guid Id { get; set; }

    public Guid CompanyId { get; set; }

    public Company Company { get; set; } = null!;

    public Guid CustomerId { get; set; }

    public Customer Customer { get; set; } = null!;

    public ICollection<TaskItem> LinkedTasks { get; set; } = new List<TaskItem>();

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public int Progress { get; set; }

    public string Owner { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public DateTime StartDate { get; set; } = DateTime.Now.Date;

    public DateTime DueDate { get; set; } = DateTime.Now.Date;

    public string Health { get; set; } = string.Empty;

    public string UserIdsJson { get; set; } = "[]";

    public string TasksJson { get; set; } = "[]";

    public string TicketIdsJson { get; set; } = "[]";

    public string ActivityJson { get; set; } = "[]";

    public string CreatedBy { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime UpdatedAt { get; set; } = DateTime.Now;
}

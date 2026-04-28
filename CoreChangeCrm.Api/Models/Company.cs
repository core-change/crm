namespace CoreChangeCrm.Api.Models;

public class Company
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public string Accent { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public ICollection<Customer> Customers { get; set; } = new List<Customer>();

    public ICollection<Project> Projects { get; set; } = new List<Project>();

    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();

    public ICollection<Ticket> Tickets { get; set; } = new List<Ticket>();

    public ICollection<Invoice> Invoices { get; set; } = new List<Invoice>();

    public ICollection<Activity> Activities { get; set; } = new List<Activity>();

    public ICollection<LeadStage> LeadStages { get; set; } = new List<LeadStage>();

    public ICollection<Lead> Leads { get; set; } = new List<Lead>();

    public ICollection<UserCompany> UserCompanies { get; set; } = new List<UserCompany>();
}

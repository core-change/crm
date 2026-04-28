namespace CoreChangeCrm.Api.Models;

public class Lead
{
    public Guid Id { get; set; }

    public Guid CompanyId { get; set; }

    public Company Company { get; set; } = null!;

    public Guid StageId { get; set; }

    public LeadStage Stage { get; set; } = null!;

    public string CompanyName { get; set; } = string.Empty;

    public string Contact { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Industry { get; set; } = string.Empty;

    public string Source { get; set; } = string.Empty;

    public decimal Value { get; set; }

    public string Notes { get; set; } = string.Empty;

    public string ActivityJson { get; set; } = "[]";

    public string CreatedBy { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime UpdatedAt { get; set; } = DateTime.Now;
}

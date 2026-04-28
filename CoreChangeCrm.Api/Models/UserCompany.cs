namespace CoreChangeCrm.Api.Models;

public class UserCompany
{
    public Guid UserId { get; set; }

    public AppUser User { get; set; } = null!;

    public Guid CompanyId { get; set; }

    public Company Company { get; set; } = null!;
}

using CoreChangeCrm.Api.Models;

namespace CoreChangeCrm.Api.Repositories;

public interface IUserRepository
{
    Task<List<AppUser>> GetAllAsync(CancellationToken cancellationToken = default);

    Task<AppUser?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<AppUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);

    Task<List<Role>> GetRolesByNamesAsync(IEnumerable<string> roleNames, CancellationToken cancellationToken = default);

    Task<Role?> GetRoleByNameAsync(string roleName, CancellationToken cancellationToken = default);

    Task<List<Role>> GetAllRolesAsync(CancellationToken cancellationToken = default);

    Task<List<Company>> GetAllCompaniesAsync(CancellationToken cancellationToken = default);

    Task<List<Customer>> GetAllCustomersAsync(CancellationToken cancellationToken = default);

    Task<List<Invoice>> GetAllInvoicesAsync(CancellationToken cancellationToken = default);

    Task<List<string>> GetAllInvoiceNumbersAsync(CancellationToken cancellationToken = default);

    Task<List<Project>> GetAllProjectsAsync(CancellationToken cancellationToken = default);

    Task<List<TaskItem>> GetAllTasksAsync(CancellationToken cancellationToken = default);

    Task<List<Ticket>> GetAllTicketsAsync(
        string? status = null,
        string? priority = null,
        string? assignee = null,
        Guid? companyId = null,
        string? company = null,
        Guid? customerId = null,
        DateTime? updatedFrom = null,
        DateTime? updatedTo = null,
        string? search = null,
        string? sortBy = null,
        string? sortDirection = null,
        CancellationToken cancellationToken = default);

    Task<List<Activity>> GetAllActivitiesAsync(DateTime? startDate = null, DateTime? endDate = null, CancellationToken cancellationToken = default);

    Task<List<Lead>> GetAllLeadsAsync(CancellationToken cancellationToken = default);

    Task<List<LeadStage>> GetAllLeadStagesAsync(CancellationToken cancellationToken = default);

    Task<Company?> GetCompanyByIdAsync(Guid companyId, CancellationToken cancellationToken = default);

    Task<Company?> GetCompanyByNameAsync(string companyName, CancellationToken cancellationToken = default);

    Task<Customer?> GetCustomerByIdAsync(Guid customerId, CancellationToken cancellationToken = default);

    Task<Invoice?> GetInvoiceByIdAsync(Guid invoiceId, CancellationToken cancellationToken = default);

    Task<Project?> GetProjectByIdAsync(Guid projectId, CancellationToken cancellationToken = default);

    Task<TaskItem?> GetTaskByIdAsync(Guid taskId, CancellationToken cancellationToken = default);

    Task<Ticket?> GetTicketByIdAsync(Guid ticketId, CancellationToken cancellationToken = default);

    Task<Activity?> GetActivityByIdAsync(Guid activityId, CancellationToken cancellationToken = default);

    Task<Lead?> GetLeadByIdAsync(Guid leadId, CancellationToken cancellationToken = default);

    Task<LeadStage?> GetLeadStageByIdAsync(Guid stageId, CancellationToken cancellationToken = default);

    Task<LeadStage?> GetLeadStageByNameAsync(Guid companyId, string stageName, CancellationToken cancellationToken = default);

    Task<int> GetActiveLeadCountForStageAsync(Guid stageId, CancellationToken cancellationToken = default);

    Task<List<Company>> GetCompaniesByNamesAsync(IEnumerable<string> companyNames, CancellationToken cancellationToken = default);

    Task AddAsync(AppUser user, CancellationToken cancellationToken = default);

    Task AddCompanyAsync(Company company, CancellationToken cancellationToken = default);

    Task AddCustomerAsync(Customer customer, CancellationToken cancellationToken = default);

    Task AddInvoiceAsync(Invoice invoice, CancellationToken cancellationToken = default);

    Task AddProjectAsync(Project project, CancellationToken cancellationToken = default);

    Task AddTaskAsync(TaskItem task, CancellationToken cancellationToken = default);

    Task AddTicketAsync(Ticket ticket, CancellationToken cancellationToken = default);

    Task AddActivityAsync(Activity activity, CancellationToken cancellationToken = default);

    Task AddLeadAsync(Lead lead, CancellationToken cancellationToken = default);

    Task AddLeadStageAsync(LeadStage stage, CancellationToken cancellationToken = default);

    void RemoveCompany(Company company);

    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}

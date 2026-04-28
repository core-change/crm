using CoreChangeCrm.Api.Data;
using CoreChangeCrm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CoreChangeCrm.Api.Repositories;

public class UserRepository(AppDbContext dbContext) : IUserRepository
{
    public Task<List<AppUser>> GetAllAsync(CancellationToken cancellationToken = default)
        => dbContext.Users
            .Where(user => !user.IsDeleted)
            .Include(user => user.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .Include(user => user.UserCompanies)
            .ThenInclude(userCompany => userCompany.Company)
            .OrderBy(user => user.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<AppUser?> GetByIdAsync(Guid userId, CancellationToken cancellationToken = default)
        => dbContext.Users
            .Where(user => !user.IsDeleted)
            .Include(user => user.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .Include(user => user.UserCompanies)
            .ThenInclude(userCompany => userCompany.Company)
            .FirstOrDefaultAsync(user => user.Id == userId, cancellationToken);

    public Task<AppUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
        => dbContext.Users
            .Include(user => user.UserRoles)
            .ThenInclude(userRole => userRole.Role)
            .Include(user => user.UserCompanies)
            .ThenInclude(userCompany => userCompany.Company)
            .FirstOrDefaultAsync(user => user.Email == email && !user.IsDeleted, cancellationToken);

    public async Task<List<Role>> GetRolesByNamesAsync(IEnumerable<string> roleNames, CancellationToken cancellationToken = default)
    {
        var normalizedNames = roleNames
            .Where(roleName => !string.IsNullOrWhiteSpace(roleName))
            .Select(roleName => roleName.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var roles = await dbContext.Roles
            .Include(role => role.Permissions)
            .ToListAsync(cancellationToken);

        return roles
            .Where(role => normalizedNames.Contains(role.Name, StringComparer.OrdinalIgnoreCase))
            .ToList();
    }

    public Task<Role?> GetRoleByNameAsync(string roleName, CancellationToken cancellationToken = default)
        => dbContext.Roles
            .Include(role => role.Permissions)
            .FirstOrDefaultAsync(role => role.Name == roleName, cancellationToken);

    public Task<List<Role>> GetAllRolesAsync(CancellationToken cancellationToken = default)
        => dbContext.Roles
            .Include(role => role.Permissions)
            .OrderBy(role => role.Name)
            .ToListAsync(cancellationToken);

    public Task<List<Company>> GetAllCompaniesAsync(CancellationToken cancellationToken = default)
        => dbContext.Companies
            .Where(company => !company.IsDeleted)
            .OrderBy(company => company.Name)
            .ToListAsync(cancellationToken);

    public Task<List<Customer>> GetAllCustomersAsync(CancellationToken cancellationToken = default)
        => dbContext.Customers
            .Where(customer => !customer.IsDeleted)
            .Include(customer => customer.Company)
            .OrderBy(customer => customer.Name)
            .ToListAsync(cancellationToken);

    public Task<List<Invoice>> GetAllInvoicesAsync(CancellationToken cancellationToken = default)
        => dbContext.Invoices
            .Where(invoice => !invoice.IsDeleted)
            .Include(invoice => invoice.Company)
            .Include(invoice => invoice.Customer)
            .Include(invoice => invoice.Items)
            .OrderByDescending(invoice => invoice.DueDate)
            .ThenByDescending(invoice => invoice.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<List<string>> GetAllInvoiceNumbersAsync(CancellationToken cancellationToken = default)
        => dbContext.Invoices
            .Select(invoice => invoice.InvoiceNumber)
            .ToListAsync(cancellationToken);

    public Task<List<Project>> GetAllProjectsAsync(CancellationToken cancellationToken = default)
        => dbContext.Projects
            .Where(project => !project.IsDeleted)
            .Include(project => project.Company)
            .Include(project => project.Customer)
            .OrderBy(project => project.Name)
            .ToListAsync(cancellationToken);

    public Task<List<TaskItem>> GetAllTasksAsync(CancellationToken cancellationToken = default)
        => dbContext.Tasks
            .Where(task => !task.IsDeleted)
            .Include(task => task.Company)
            .Include(task => task.Project)
            .Include(task => task.Customer)
            .OrderBy(task => task.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<List<Ticket>> GetAllTicketsAsync(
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
        CancellationToken cancellationToken = default)
    {
        var query = dbContext.Tickets
            .Where(ticket => !ticket.IsDeleted)
            .Include(ticket => ticket.Company)
            .Include(ticket => ticket.Customer)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status))
        {
            var normalizedStatus = status.Trim();
            query = query.Where(ticket => ticket.Status == normalizedStatus);
        }

        if (!string.IsNullOrWhiteSpace(priority))
        {
            var normalizedPriority = priority.Trim();
            query = query.Where(ticket => ticket.Priority == normalizedPriority);
        }

        if (!string.IsNullOrWhiteSpace(assignee))
        {
            var normalizedAssignee = assignee.Trim();
            query = query.Where(ticket => ticket.Assignee == normalizedAssignee);
        }

        if (companyId.HasValue && companyId.Value != Guid.Empty)
        {
            query = query.Where(ticket => ticket.CompanyId == companyId.Value);
        }

        if (!string.IsNullOrWhiteSpace(company) && !company.Equals("ALL", StringComparison.OrdinalIgnoreCase))
        {
            var normalizedCompany = company.Trim();
            query = query.Where(ticket => ticket.Company.Name == normalizedCompany);
        }

        if (customerId.HasValue && customerId.Value != Guid.Empty)
        {
            query = query.Where(ticket => ticket.CustomerId == customerId.Value);
        }

        if (updatedFrom.HasValue)
        {
            query = query.Where(ticket => ticket.UpdatedAt >= updatedFrom.Value);
        }

        if (updatedTo.HasValue)
        {
            query = query.Where(ticket => ticket.UpdatedAt <= updatedTo.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var normalizedSearch = search.Trim();
            query = query.Where(ticket =>
                ticket.Subject.Contains(normalizedSearch) ||
                ticket.Assignee.Contains(normalizedSearch) ||
                ticket.Customer.Name.Contains(normalizedSearch));
        }

        var descending = string.Equals(sortDirection, "desc", StringComparison.OrdinalIgnoreCase);
        query = sortBy?.Trim().ToLowerInvariant() switch
        {
            "subject" => descending ? query.OrderByDescending(ticket => ticket.Subject) : query.OrderBy(ticket => ticket.Subject),
            "company" => descending ? query.OrderByDescending(ticket => ticket.Company.Name) : query.OrderBy(ticket => ticket.Company.Name),
            "status" => descending ? query.OrderByDescending(ticket => ticket.Status) : query.OrderBy(ticket => ticket.Status),
            "priority" => descending ? query.OrderByDescending(ticket => ticket.Priority) : query.OrderBy(ticket => ticket.Priority),
            "assignee" => descending ? query.OrderByDescending(ticket => ticket.Assignee) : query.OrderBy(ticket => ticket.Assignee),
            "updatedat" => descending ? query.OrderByDescending(ticket => ticket.UpdatedAt) : query.OrderBy(ticket => ticket.UpdatedAt),
            _ => query.OrderByDescending(ticket => ticket.UpdatedAt)
        };

        return query.ToListAsync(cancellationToken);
    }

    public Task<List<Activity>> GetAllActivitiesAsync(DateTime? startDate = null, DateTime? endDate = null, CancellationToken cancellationToken = default)
    {
        var query = dbContext.Activities
            .Where(activity => !activity.IsDeleted)
            .Include(activity => activity.Company)
            .Include(activity => activity.Lead)
            .Include(activity => activity.Project)
            .Include(activity => activity.Task)
            .Include(activity => activity.Customer)
            .AsQueryable();

        if (startDate.HasValue)
        {
            var normalizedStart = startDate.Value.Date;
            query = query.Where(activity => activity.DueDate >= normalizedStart);
        }

        if (endDate.HasValue)
        {
            var normalizedEnd = endDate.Value.Date;
            query = query.Where(activity => activity.DueDate <= normalizedEnd);
        }

        return query
            .OrderBy(activity => activity.DueDate)
            .ThenBy(activity => activity.CreatedAt)
            .ToListAsync(cancellationToken);
    }

    public Task<List<Lead>> GetAllLeadsAsync(CancellationToken cancellationToken = default)
        => dbContext.Leads
            .Where(lead => !lead.IsDeleted)
            .Include(lead => lead.Company)
            .Include(lead => lead.Stage)
            .OrderByDescending(lead => lead.CreatedAt)
            .ToListAsync(cancellationToken);

    public Task<List<LeadStage>> GetAllLeadStagesAsync(CancellationToken cancellationToken = default)
        => dbContext.LeadStages
            .Where(stage => !stage.IsDeleted && !stage.Company.IsDeleted)
            .Include(stage => stage.Company)
            .OrderBy(stage => stage.Company.Name)
            .ThenBy(stage => stage.Order)
            .ToListAsync(cancellationToken);

    public Task<Company?> GetCompanyByIdAsync(Guid companyId, CancellationToken cancellationToken = default)
        => dbContext.Companies.FirstOrDefaultAsync(company => company.Id == companyId && !company.IsDeleted, cancellationToken);

    public Task<Company?> GetCompanyByNameAsync(string companyName, CancellationToken cancellationToken = default)
        => dbContext.Companies.FirstOrDefaultAsync(company => company.Name == companyName && !company.IsDeleted, cancellationToken);

    public Task<Customer?> GetCustomerByIdAsync(Guid customerId, CancellationToken cancellationToken = default)
        => dbContext.Customers
            .Where(customer => !customer.IsDeleted)
            .Include(customer => customer.Company)
            .FirstOrDefaultAsync(customer => customer.Id == customerId, cancellationToken);

    public Task<Invoice?> GetInvoiceByIdAsync(Guid invoiceId, CancellationToken cancellationToken = default)
        => dbContext.Invoices
            .Where(invoice => !invoice.IsDeleted)
            .Include(invoice => invoice.Company)
            .Include(invoice => invoice.Customer)
            .Include(invoice => invoice.Items)
            .FirstOrDefaultAsync(invoice => invoice.Id == invoiceId, cancellationToken);

    public Task<Project?> GetProjectByIdAsync(Guid projectId, CancellationToken cancellationToken = default)
        => dbContext.Projects
            .Where(project => !project.IsDeleted)
            .Include(project => project.Company)
            .Include(project => project.Customer)
            .FirstOrDefaultAsync(project => project.Id == projectId, cancellationToken);

    public Task<TaskItem?> GetTaskByIdAsync(Guid taskId, CancellationToken cancellationToken = default)
        => dbContext.Tasks
            .Where(task => !task.IsDeleted)
            .Include(task => task.Company)
            .Include(task => task.Project)
            .Include(task => task.Customer)
            .FirstOrDefaultAsync(task => task.Id == taskId, cancellationToken);

    public Task<Ticket?> GetTicketByIdAsync(Guid ticketId, CancellationToken cancellationToken = default)
        => dbContext.Tickets
            .Where(ticket => !ticket.IsDeleted)
            .Include(ticket => ticket.Company)
            .Include(ticket => ticket.Customer)
            .FirstOrDefaultAsync(ticket => ticket.Id == ticketId, cancellationToken);

    public Task<Activity?> GetActivityByIdAsync(Guid activityId, CancellationToken cancellationToken = default)
        => dbContext.Activities
            .Where(activity => !activity.IsDeleted)
            .Include(activity => activity.Company)
            .Include(activity => activity.Lead)
            .Include(activity => activity.Project)
            .Include(activity => activity.Task)
            .Include(activity => activity.Customer)
            .FirstOrDefaultAsync(activity => activity.Id == activityId, cancellationToken);

    public Task<Lead?> GetLeadByIdAsync(Guid leadId, CancellationToken cancellationToken = default)
        => dbContext.Leads
            .Where(lead => !lead.IsDeleted)
            .Include(lead => lead.Company)
            .Include(lead => lead.Stage)
            .FirstOrDefaultAsync(lead => lead.Id == leadId, cancellationToken);

    public Task<LeadStage?> GetLeadStageByIdAsync(Guid stageId, CancellationToken cancellationToken = default)
        => dbContext.LeadStages
            .Where(stage => !stage.IsDeleted)
            .Include(stage => stage.Company)
            .FirstOrDefaultAsync(stage => stage.Id == stageId, cancellationToken);

    public Task<LeadStage?> GetLeadStageByNameAsync(Guid companyId, string stageName, CancellationToken cancellationToken = default)
        => dbContext.LeadStages
            .Where(stage => !stage.IsDeleted)
            .FirstOrDefaultAsync(stage => stage.CompanyId == companyId && stage.Name == stageName, cancellationToken);

    public Task<int> GetActiveLeadCountForStageAsync(Guid stageId, CancellationToken cancellationToken = default)
        => dbContext.Leads.CountAsync(lead => lead.StageId == stageId && !lead.IsDeleted, cancellationToken);

    public async Task<List<Company>> GetCompaniesByNamesAsync(IEnumerable<string> companyNames, CancellationToken cancellationToken = default)
    {
        var normalizedNames = companyNames
            .Where(companyName => !string.IsNullOrWhiteSpace(companyName))
            .Select(companyName => companyName.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var companies = await dbContext.Companies
            .Where(company => !company.IsDeleted)
            .ToListAsync(cancellationToken);

        return companies
            .Where(company => normalizedNames.Contains(company.Name, StringComparer.OrdinalIgnoreCase))
            .ToList();
    }

    public Task AddAsync(AppUser user, CancellationToken cancellationToken = default)
        => dbContext.Users.AddAsync(user, cancellationToken).AsTask();

    public Task AddCompanyAsync(Company company, CancellationToken cancellationToken = default)
        => dbContext.Companies.AddAsync(company, cancellationToken).AsTask();

    public Task AddCustomerAsync(Customer customer, CancellationToken cancellationToken = default)
        => dbContext.Customers.AddAsync(customer, cancellationToken).AsTask();

    public Task AddInvoiceAsync(Invoice invoice, CancellationToken cancellationToken = default)
        => dbContext.Invoices.AddAsync(invoice, cancellationToken).AsTask();

    public Task AddProjectAsync(Project project, CancellationToken cancellationToken = default)
        => dbContext.Projects.AddAsync(project, cancellationToken).AsTask();

    public Task AddTaskAsync(TaskItem task, CancellationToken cancellationToken = default)
        => dbContext.Tasks.AddAsync(task, cancellationToken).AsTask();

    public Task AddTicketAsync(Ticket ticket, CancellationToken cancellationToken = default)
        => dbContext.Tickets.AddAsync(ticket, cancellationToken).AsTask();

    public Task AddActivityAsync(Activity activity, CancellationToken cancellationToken = default)
        => dbContext.Activities.AddAsync(activity, cancellationToken).AsTask();

    public Task AddLeadAsync(Lead lead, CancellationToken cancellationToken = default)
        => dbContext.Leads.AddAsync(lead, cancellationToken).AsTask();

    public Task AddLeadStageAsync(LeadStage stage, CancellationToken cancellationToken = default)
        => dbContext.LeadStages.AddAsync(stage, cancellationToken).AsTask();

    public void RemoveCompany(Company company)
        => dbContext.Companies.Remove(company);

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
        => dbContext.SaveChangesAsync(cancellationToken);
}

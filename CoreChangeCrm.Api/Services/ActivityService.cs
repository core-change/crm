using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Activities;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class ActivityService(IUserRepository userRepository) : IActivityService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllActivitiesAsync(
        DateTime? date,
        DateTime? startDate,
        DateTime? endDate,
        int? year,
        int? month,
        CancellationToken cancellationToken = default)
    {
        var range = ResolveDateRange(date, startDate, endDate, year, month);
        if (!range.Success)
        {
            return ServiceResult<IEnumerable<JsonObject>>.Fail(range.Message, range.StatusCode);
        }

        var activities = await userRepository.GetAllActivitiesAsync(range.Data.StartDate, range.Data.EndDate, cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(activities.Select(ToResponse).ToList(), "Activities retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetActivityByIdAsync(Guid activityId, CancellationToken cancellationToken = default)
    {
        var activity = await userRepository.GetActivityByIdAsync(activityId, cancellationToken);
        if (activity is null)
        {
            return ServiceResult<JsonObject>.Fail("Activity not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(activity), "Activity retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateActivityAsync(CreateActivityRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(
            request.CompanyId,
            request.Company,
            request.LeadId,
            request.ProjectId,
            request.TaskId,
            request.CustomerId,
            cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var now = DateTime.Now;
        var activity = ApplyRequest(
            new Activity
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Company.Id,
                Company = normalized.Data.Company,
                Lead = normalized.Data.Lead,
                Project = normalized.Data.Project,
                Task = normalized.Data.Task,
                Customer = normalized.Data.Customer,
                CreatedAt = now,
                UpdatedAt = now
            },
            request);

        await userRepository.AddActivityAsync(activity, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(activity), "Activity created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateActivityAsync(Guid activityId, UpdateActivityRequest request, CancellationToken cancellationToken = default)
    {
        var activity = await userRepository.GetActivityByIdAsync(activityId, cancellationToken);
        if (activity is null)
        {
            return ServiceResult<JsonObject>.Fail("Activity not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(
            request.CompanyId,
            request.Company,
            request.LeadId,
            request.ProjectId,
            request.TaskId,
            request.CustomerId,
            cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        activity.CompanyId = normalized.Data!.Company.Id;
        activity.Company = normalized.Data.Company;
        activity.Lead = normalized.Data.Lead;
        activity.Project = normalized.Data.Project;
        activity.Task = normalized.Data.Task;
        activity.Customer = normalized.Data.Customer;
        ApplyRequest(activity, request);
        activity.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(activity), "Activity updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteActivityAsync(Guid activityId, CancellationToken cancellationToken = default)
    {
        var activity = await userRepository.GetActivityByIdAsync(activityId, cancellationToken);
        if (activity is null)
        {
            return ServiceResult<object>.Fail("Activity not found.", StatusCodes.Status404NotFound);
        }

        activity.IsDeleted = true;
        activity.DeletedAt = DateTime.Now;
        activity.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { activityId = activity.Id }, "Activity deleted successfully.");
    }

    private static ServiceResult<(DateTime? StartDate, DateTime? EndDate)> ResolveDateRange(
        DateTime? date,
        DateTime? startDate,
        DateTime? endDate,
        int? year,
        int? month)
    {
        if (date.HasValue)
        {
            return ServiceResult<(DateTime?, DateTime?)>.Ok((date.Value.Date, date.Value.Date));
        }

        if (month.HasValue)
        {
            if (month.Value is < 1 or > 12)
            {
                return ServiceResult<(DateTime?, DateTime?)>.Fail("month must be between 1 and 12.");
            }

            var normalizedYear = year ?? DateTime.Now.Year;
            var monthStart = new DateTime(normalizedYear, month.Value, 1);
            return ServiceResult<(DateTime?, DateTime?)>.Ok((monthStart, monthStart.AddMonths(1).AddDays(-1)));
        }

        if (startDate.HasValue && endDate.HasValue && startDate.Value.Date > endDate.Value.Date)
        {
            return ServiceResult<(DateTime?, DateTime?)>.Fail("startDate must be before or equal to endDate.");
        }

        return ServiceResult<(DateTime?, DateTime?)>.Ok((startDate?.Date, endDate?.Date));
    }

    private async Task<ServiceResult<(Company Company, Lead? Lead, Project? Project, TaskItem? Task, Customer? Customer)>> NormalizeAsync(
        Guid? companyId,
        string companyName,
        Guid? leadId,
        Guid? projectId,
        Guid? taskId,
        Guid? customerId,
        CancellationToken cancellationToken)
    {
        Company? company = null;
        Lead? lead = null;
        Project? project = null;
        TaskItem? task = null;
        Customer? customer = null;

        if (companyId.HasValue && companyId.Value != Guid.Empty)
        {
            company = await userRepository.GetCompanyByIdAsync(companyId.Value, cancellationToken);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
            }
        }
        else if (!string.IsNullOrWhiteSpace(companyName))
        {
            company = await userRepository.GetCompanyByNameAsync(companyName.Trim(), cancellationToken);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
            }
        }

        if (leadId.HasValue && leadId.Value != Guid.Empty)
        {
            lead = await userRepository.GetLeadByIdAsync(leadId.Value, cancellationToken);
            if (lead is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected lead does not exist.", StatusCodes.Status404NotFound);
            }

            company = ResolveCompany(company, lead.Company);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("Linked records must belong to the selected company.");
            }
        }

        if (projectId.HasValue && projectId.Value != Guid.Empty)
        {
            project = await userRepository.GetProjectByIdAsync(projectId.Value, cancellationToken);
            if (project is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected project does not exist.", StatusCodes.Status404NotFound);
            }

            company = ResolveCompany(company, project.Company);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("Linked records must belong to the selected company.");
            }
        }

        if (taskId.HasValue && taskId.Value != Guid.Empty)
        {
            task = await userRepository.GetTaskByIdAsync(taskId.Value, cancellationToken);
            if (task is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected task does not exist.", StatusCodes.Status404NotFound);
            }

            company = ResolveCompany(company, task.Company);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("Linked records must belong to the selected company.");
            }
        }

        if (customerId.HasValue && customerId.Value != Guid.Empty)
        {
            customer = await userRepository.GetCustomerByIdAsync(customerId.Value, cancellationToken);
            if (customer is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("The selected customer does not exist.", StatusCodes.Status404NotFound);
            }

            company = ResolveCompany(company, customer.Company);
            if (company is null)
            {
                return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("Linked records must belong to the selected company.");
            }
        }

        if (company is null)
        {
            return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Fail("companyId, company, or a linked record is required.");
        }

        return ServiceResult<(Company, Lead?, Project?, TaskItem?, Customer?)>.Ok((company, lead, project, task, customer));
    }

    private static Company? ResolveCompany(Company? currentCompany, Company linkedCompany)
        => currentCompany is null || currentCompany.Id == linkedCompany.Id ? linkedCompany : null;

    private static Activity ApplyRequest(Activity activity, CreateActivityRequest request)
    {
        activity.LeadId = request.LeadId is Guid leadId && leadId != Guid.Empty ? leadId : null;
        activity.ProjectId = request.ProjectId is Guid projectId && projectId != Guid.Empty ? projectId : null;
        activity.TaskId = request.TaskId is Guid taskId && taskId != Guid.Empty ? taskId : null;
        activity.CustomerId = request.CustomerId is Guid customerId && customerId != Guid.Empty ? customerId : null;
        activity.Title = request.Title.Trim();
        activity.Type = request.Type.Trim();
        activity.Priority = request.Priority.Trim();
        activity.Status = request.Status.Trim();
        activity.DueDate = request.DueDate == default ? DateTime.Now.Date : request.DueDate.Date;
        activity.Description = request.Description?.Trim() ?? string.Empty;
        if (!string.IsNullOrWhiteSpace(request.CreatedBy))
        {
            activity.CreatedBy = request.CreatedBy.Trim();
        }

        return activity;
    }

    private static Activity ApplyRequest(Activity activity, UpdateActivityRequest request)
        => ApplyRequest(activity, new CreateActivityRequest
        {
            CompanyId = request.CompanyId,
            Company = request.Company,
            LeadId = request.LeadId,
            ProjectId = request.ProjectId,
            TaskId = request.TaskId,
            CustomerId = request.CustomerId,
            Title = request.Title,
            Type = request.Type,
            Priority = request.Priority,
            Status = request.Status,
            DueDate = request.DueDate,
            Description = request.Description,
            CreatedBy = string.IsNullOrWhiteSpace(request.CreatedBy) ? activity.CreatedBy : request.CreatedBy
        });

    private static JsonObject ToResponse(Activity activity)
        => new()
        {
            ["id"] = activity.Id.ToString(),
            ["company"] = activity.Company.Name,
            ["title"] = activity.Title,
            ["type"] = activity.Type,
            ["priority"] = activity.Priority,
            ["status"] = activity.Status,
            ["dueDate"] = activity.DueDate.ToString("yyyy-MM-dd"),
            ["description"] = activity.Description,
            ["linkedTo"] = new JsonObject
            {
                ["leadId"] = activity.LeadId?.ToString(),
                ["projectId"] = activity.ProjectId?.ToString(),
                ["taskId"] = activity.TaskId?.ToString(),
                ["customerId"] = activity.CustomerId?.ToString()
            },
            ["createdBy"] = activity.CreatedBy,
            ["createdAt"] = activity.CreatedAt,
            ["updatedAt"] = activity.UpdatedAt
        };
}

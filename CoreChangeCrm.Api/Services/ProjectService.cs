using System.Text.Json;
using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Projects;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class ProjectService(IUserRepository userRepository) : IProjectService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllProjectsAsync(CancellationToken cancellationToken = default)
    {
        var projects = await userRepository.GetAllProjectsAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(projects.Select(ToResponse).ToList(), "Projects retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetProjectByIdAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        var project = await userRepository.GetProjectByIdAsync(projectId, cancellationToken);
        if (project is null)
        {
            return ServiceResult<JsonObject>.Fail("Project not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(project), "Project retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateProjectAsync(CreateProjectRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var now = DateTime.Now;
        var project = ApplyRequest(
            new Project
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Company.Id,
                Company = normalized.Data.Company,
                CustomerId = normalized.Data.Customer.Id,
                Customer = normalized.Data.Customer,
                CreatedAt = now,
                UpdatedAt = now
            },
            request);

        await userRepository.AddProjectAsync(project, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(project), "Project created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateProjectAsync(Guid projectId, UpdateProjectRequest request, CancellationToken cancellationToken = default)
    {
        var project = await userRepository.GetProjectByIdAsync(projectId, cancellationToken);
        if (project is null)
        {
            return ServiceResult<JsonObject>.Fail("Project not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        project.CompanyId = normalized.Data!.Company.Id;
        project.Company = normalized.Data.Company;
        project.CustomerId = normalized.Data.Customer.Id;
        project.Customer = normalized.Data.Customer;
        ApplyRequest(project, request);
        project.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(project), "Project updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteProjectAsync(Guid projectId, CancellationToken cancellationToken = default)
    {
        var project = await userRepository.GetProjectByIdAsync(projectId, cancellationToken);
        if (project is null)
        {
            return ServiceResult<object>.Fail("Project not found.", StatusCodes.Status404NotFound);
        }

        project.IsDeleted = true;
        project.DeletedAt = DateTime.Now;
        project.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { projectId = project.Id }, "Project deleted successfully.");
    }

    private async Task<ServiceResult<(Company Company, Customer Customer)>> NormalizeAsync(Guid customerId, CancellationToken cancellationToken)
    {
        if (customerId == Guid.Empty)
        {
            return ServiceResult<(Company, Customer)>.Fail("customerId is required.");
        }

        var customer = await userRepository.GetCustomerByIdAsync(customerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<(Company, Customer)>.Fail("The selected customer does not exist.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<(Company, Customer)>.Ok((customer.Company, customer));
    }

    private static Project ApplyRequest(Project project, CreateProjectRequest request)
    {
        project.Name = request.Name.Trim();
        project.Description = request.Description?.Trim() ?? string.Empty;
        project.Progress = Math.Clamp(request.Progress, 0, 100);
        project.Owner = request.Owner?.Trim() ?? string.Empty;
        project.Status = request.Status.Trim();
        project.StartDate = request.StartDate == default ? DateTime.Now.Date : request.StartDate.Date;
        project.DueDate = request.DueDate == default ? DateTime.Now.Date : request.DueDate.Date;
        project.Health = request.Health.Trim();
        project.UserIdsJson = Serialize(request.UserIds ?? []);
        project.TasksJson = Serialize((request.Tasks ?? []).Select(task => new ProjectTaskItem
        {
            Id = task.Id.Trim(),
            Name = task.Name.Trim(),
            Status = task.Status.Trim(),
            AssignedUserId = task.AssignedUserId?.Trim() ?? string.Empty
        }).ToList());
        project.TicketIdsJson = Serialize((request.TicketIds ?? []).Select(ticketId => ticketId.Trim()).Where(ticketId => !string.IsNullOrWhiteSpace(ticketId)).ToList());
        project.ActivityJson = Serialize((request.Activity ?? []).Select(activity => new ProjectActivityItem
        {
            Id = activity.Id.Trim(),
            Action = activity.Action.Trim(),
            CreatedAt = activity.CreatedAt == default ? DateTime.Now : activity.CreatedAt
        }).ToList());
        if (!string.IsNullOrWhiteSpace(request.CreatedBy))
        {
            project.CreatedBy = request.CreatedBy.Trim();
        }

        return project;
    }

    private static Project ApplyRequest(Project project, UpdateProjectRequest request)
        => ApplyRequest(project, new CreateProjectRequest
        {
            CustomerId = request.CustomerId,
            Name = request.Name,
            Description = request.Description,
            Progress = request.Progress,
            Owner = request.Owner,
            Status = request.Status,
            StartDate = request.StartDate,
            DueDate = request.DueDate,
            Health = request.Health,
            UserIds = request.UserIds,
            Tasks = request.Tasks,
            TicketIds = request.TicketIds,
            Activity = request.Activity,
            CreatedBy = string.IsNullOrWhiteSpace(request.CreatedBy) ? project.CreatedBy : request.CreatedBy
        });

    private static JsonObject ToResponse(Project project)
    {
        var userIds = new JsonArray();
        foreach (var userId in Deserialize<List<string>>(project.UserIdsJson))
        {
            userIds.Add(userId);
        }

        var tasks = new JsonArray();
        foreach (var task in Deserialize<List<ProjectTaskItem>>(project.TasksJson))
        {
            tasks.Add(new JsonObject
            {
                ["id"] = task.Id,
                ["name"] = task.Name,
                ["status"] = task.Status,
                ["assignedUserId"] = task.AssignedUserId
            });
        }

        var ticketIds = new JsonArray();
        foreach (var ticketId in Deserialize<List<string>>(project.TicketIdsJson))
        {
            ticketIds.Add(ticketId);
        }

        var activity = new JsonArray();
        foreach (var item in Deserialize<List<ProjectActivityItem>>(project.ActivityJson))
        {
            activity.Add(new JsonObject
            {
                ["id"] = item.Id,
                ["action"] = item.Action,
                ["createdAt"] = item.CreatedAt
            });
        }

        return new JsonObject
        {
            ["id"] = project.Id.ToString(),
            ["company"] = project.Company.Name,
            ["customerId"] = project.CustomerId.ToString(),
            ["name"] = project.Name,
            ["description"] = project.Description,
            ["progress"] = project.Progress,
            ["owner"] = project.Owner,
            ["status"] = project.Status,
            ["startDate"] = project.StartDate,
            ["dueDate"] = project.DueDate,
            ["health"] = project.Health,
            ["userIds"] = userIds,
            ["tasks"] = tasks,
            ["ticketIds"] = ticketIds,
            ["activity"] = activity,
            ["createdBy"] = project.CreatedBy,
            ["createdAt"] = project.CreatedAt,
            ["updatedAt"] = project.UpdatedAt
        };
    }

    private static string Serialize<T>(T value)
        => JsonSerializer.Serialize(value);

    private static T Deserialize<T>(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
        {
            return Activator.CreateInstance<T>();
        }

        try
        {
            return JsonSerializer.Deserialize<T>(json) ?? Activator.CreateInstance<T>();
        }
        catch
        {
            return Activator.CreateInstance<T>();
        }
    }

    private sealed class ProjectTaskItem
    {
        public string Id { get; set; } = string.Empty;

        public string Name { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        public string AssignedUserId { get; set; } = string.Empty;
    }

    private sealed class ProjectActivityItem
    {
        public string Id { get; set; } = string.Empty;

        public string Action { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}

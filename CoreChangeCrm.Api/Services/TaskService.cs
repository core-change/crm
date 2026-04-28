using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Tasks;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class TaskService(IUserRepository userRepository) : ITaskService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllTasksAsync(CancellationToken cancellationToken = default)
    {
        var tasks = await userRepository.GetAllTasksAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(tasks.Select(ToResponse).ToList(), "Tasks retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetTaskByIdAsync(Guid taskId, CancellationToken cancellationToken = default)
    {
        var task = await userRepository.GetTaskByIdAsync(taskId, cancellationToken);
        if (task is null)
        {
            return ServiceResult<JsonObject>.Fail("Task not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(task), "Task retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateTaskAsync(CreateTaskRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(request.ProjectId, request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var now = DateTime.Now;
        var task = ApplyRequest(
            new TaskItem
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Company.Id,
                Company = normalized.Data.Company,
                ProjectId = normalized.Data.Project?.Id,
                Project = normalized.Data.Project,
                CustomerId = normalized.Data.Customer?.Id,
                Customer = normalized.Data.Customer,
                CreatedAt = now,
                UpdatedAt = now
            },
            request);

        await userRepository.AddTaskAsync(task, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(task), "Task created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateTaskAsync(Guid taskId, UpdateTaskRequest request, CancellationToken cancellationToken = default)
    {
        var task = await userRepository.GetTaskByIdAsync(taskId, cancellationToken);
        if (task is null)
        {
            return ServiceResult<JsonObject>.Fail("Task not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(request.ProjectId, request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        task.CompanyId = normalized.Data!.Company.Id;
        task.Company = normalized.Data.Company;
        task.ProjectId = normalized.Data.Project?.Id;
        task.Project = normalized.Data.Project;
        task.CustomerId = normalized.Data.Customer?.Id;
        task.Customer = normalized.Data.Customer;
        ApplyRequest(task, request);
        task.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(task), "Task updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteTaskAsync(Guid taskId, CancellationToken cancellationToken = default)
    {
        var task = await userRepository.GetTaskByIdAsync(taskId, cancellationToken);
        if (task is null)
        {
            return ServiceResult<object>.Fail("Task not found.", StatusCodes.Status404NotFound);
        }

        task.IsDeleted = true;
        task.DeletedAt = DateTime.Now;
        task.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { taskId = task.Id }, "Task deleted successfully.");
    }

    private async Task<ServiceResult<(Company Company, Project? Project, Customer? Customer)>> NormalizeAsync(
        Guid? projectId,
        Guid? customerId,
        CancellationToken cancellationToken)
    {
        if (projectId.HasValue && projectId.Value != Guid.Empty)
        {
            var project = await userRepository.GetProjectByIdAsync(projectId.Value, cancellationToken);
            if (project is null)
            {
                return ServiceResult<(Company, Project?, Customer?)>.Fail("The selected project does not exist.", StatusCodes.Status404NotFound);
            }

            return ServiceResult<(Company, Project?, Customer?)>.Ok((project.Company, project, project.Customer));
        }

        if (customerId.HasValue && customerId.Value != Guid.Empty)
        {
            var customer = await userRepository.GetCustomerByIdAsync(customerId.Value, cancellationToken);
            if (customer is null)
            {
                return ServiceResult<(Company, Project?, Customer?)>.Fail("The selected customer does not exist.", StatusCodes.Status404NotFound);
            }

            return ServiceResult<(Company, Project?, Customer?)>.Ok((customer.Company, null, customer));
        }

        return ServiceResult<(Company, Project?, Customer?)>.Fail("projectId or customerId is required.");
    }

    private static TaskItem ApplyRequest(TaskItem task, CreateTaskRequest request)
    {
        task.Title = request.Title.Trim();
        task.Description = request.Description?.Trim() ?? string.Empty;
        task.RelatedToType = request.RelatedToType.Trim();
        task.RelatedToId = request.RelatedToId.Trim();
        task.AssignedTo = request.AssignedTo.Trim();
        task.Status = request.Status.Trim();
        task.DueDate = request.DueDate;
        if (!string.IsNullOrWhiteSpace(request.CreatedBy))
        {
            task.CreatedBy = request.CreatedBy.Trim();
        }

        return task;
    }

    private static TaskItem ApplyRequest(TaskItem task, UpdateTaskRequest request)
        => ApplyRequest(task, new CreateTaskRequest
        {
            ProjectId = request.ProjectId,
            CustomerId = request.CustomerId,
            Title = request.Title,
            Description = request.Description,
            RelatedToType = request.RelatedToType,
            RelatedToId = request.RelatedToId,
            AssignedTo = request.AssignedTo,
            Status = request.Status,
            DueDate = request.DueDate,
            CreatedBy = string.IsNullOrWhiteSpace(request.CreatedBy) ? task.CreatedBy : request.CreatedBy
        });

    private static JsonObject ToResponse(TaskItem task)
        => new()
        {
            ["id"] = task.Id.ToString(),
            ["company"] = task.Company.Name,
            ["projectId"] = task.ProjectId?.ToString(),
            ["customerId"] = task.CustomerId?.ToString(),
            ["title"] = task.Title,
            ["description"] = task.Description,
            ["relatedToType"] = task.RelatedToType,
            ["relatedToId"] = task.RelatedToId,
            ["assignedTo"] = task.AssignedTo,
            ["status"] = task.Status,
            ["dueDate"] = task.DueDate,
            ["createdBy"] = task.CreatedBy,
            ["createdAt"] = task.CreatedAt,
            ["updatedAt"] = task.UpdatedAt
        };
}

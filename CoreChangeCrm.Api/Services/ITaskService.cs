using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Tasks;

namespace CoreChangeCrm.Api.Services;

public interface ITaskService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllTasksAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetTaskByIdAsync(Guid taskId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateTaskAsync(CreateTaskRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateTaskAsync(Guid taskId, UpdateTaskRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteTaskAsync(Guid taskId, CancellationToken cancellationToken = default);
}

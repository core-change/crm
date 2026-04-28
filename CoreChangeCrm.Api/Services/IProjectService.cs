using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Projects;

namespace CoreChangeCrm.Api.Services;

public interface IProjectService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllProjectsAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetProjectByIdAsync(Guid projectId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateProjectAsync(CreateProjectRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateProjectAsync(Guid projectId, UpdateProjectRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteProjectAsync(Guid projectId, CancellationToken cancellationToken = default);
}

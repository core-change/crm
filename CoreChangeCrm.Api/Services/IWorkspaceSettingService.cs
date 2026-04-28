using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.WorkspaceSettings;

namespace CoreChangeCrm.Api.Services;

public interface IWorkspaceSettingService
{
    Task<ServiceResult<JsonObject>> GetWorkspaceSettingsAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateWorkspaceSettingsAsync(
        UpdateWorkspaceSettingsRequest request,
        CancellationToken cancellationToken = default);
}

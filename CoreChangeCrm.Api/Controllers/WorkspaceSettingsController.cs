using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.WorkspaceSettings;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class WorkspaceSettingsController(IWorkspaceSettingService workspaceSettingService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
        => ToActionResult(await workspaceSettingService.GetWorkspaceSettingsAsync(cancellationToken));

    [HttpPut]
    public async Task<IActionResult> Update(
        [FromBody] UpdateWorkspaceSettingsRequest request,
        CancellationToken cancellationToken)
        => ToActionResult(await workspaceSettingService.UpdateWorkspaceSettingsAsync(request, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

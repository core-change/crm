using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Projects;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ProjectsController(IProjectService projectService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => ToActionResult(await projectService.GetAllProjectsAsync(cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await projectService.GetProjectByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProjectRequest request, CancellationToken cancellationToken)
        => ToActionResult(await projectService.CreateProjectAsync(request, cancellationToken));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateProjectRequest request, CancellationToken cancellationToken)
        => ToActionResult(await projectService.UpdateProjectAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await projectService.DeleteProjectAsync(id, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

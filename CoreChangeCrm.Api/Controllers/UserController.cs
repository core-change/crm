using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Users;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class UserController(IUserService userService) : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest request, CancellationToken cancellationToken)
        => ToActionResult(await userService.CreateUserAsync(request, cancellationToken));

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
        => ToActionResult(await userService.GetAllUsersAsync(cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await userService.GetUserByIdAsync(id, cancellationToken));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateUserRequest request, CancellationToken cancellationToken)
        => ToActionResult(await userService.UpdateUserAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> SoftDelete(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await userService.SoftDeleteUserAsync(id, cancellationToken));

    [HttpPost("{id:guid}/roles")]
    public async Task<IActionResult> AssignRole(Guid id, [FromBody] AssignRoleRequest request, CancellationToken cancellationToken)
        => ToActionResult(await userService.AssignRoleAsync(id, request.RoleName, cancellationToken));

    [HttpDelete("{id:guid}/roles/{roleName}")]
    public async Task<IActionResult> RemoveRole(Guid id, string roleName, CancellationToken cancellationToken)
        => ToActionResult(await userService.RemoveRoleAsync(id, roleName, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

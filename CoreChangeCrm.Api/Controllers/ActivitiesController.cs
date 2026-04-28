using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Activities;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ActivitiesController(IActivityService activityService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] DateTime? date,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] int? year,
        [FromQuery] int? month,
        CancellationToken cancellationToken)
        => ToActionResult(await activityService.GetAllActivitiesAsync(date, startDate, endDate, year, month, cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await activityService.GetActivityByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateActivityRequest request, CancellationToken cancellationToken)
        => ToActionResult(await activityService.CreateActivityAsync(request, cancellationToken));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateActivityRequest request, CancellationToken cancellationToken)
        => ToActionResult(await activityService.UpdateActivityAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await activityService.DeleteActivityAsync(id, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.LeadStages;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class LeadStagesController(ILeadStageService leadStageService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? company, CancellationToken cancellationToken)
        => ToActionResult(await leadStageService.GetAllLeadStagesAsync(company, cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLeadStageRequest request, CancellationToken cancellationToken)
        => ToActionResult(await leadStageService.CreateLeadStageAsync(request, cancellationToken));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateLeadStageRequest request, CancellationToken cancellationToken)
        => ToActionResult(await leadStageService.UpdateLeadStageAsync(id, request, cancellationToken));

    [HttpPut("reorder")]
    public async Task<IActionResult> Reorder([FromBody] ReorderLeadStagesRequest request, CancellationToken cancellationToken)
        => ToActionResult(await leadStageService.ReorderLeadStagesAsync(request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await leadStageService.DeleteLeadStageAsync(id, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

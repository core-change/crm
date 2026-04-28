using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Tickets;
using CoreChangeCrm.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CoreChangeCrm.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class TicketsController(ITicketService ticketService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] string? assignee,
        [FromQuery] Guid? companyId,
        [FromQuery] string? company,
        [FromQuery] Guid? customerId,
        [FromQuery] DateTime? updatedFrom,
        [FromQuery] DateTime? updatedTo,
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] string? sortDirection,
        CancellationToken cancellationToken)
        => ToActionResult(await ticketService.GetAllTicketsAsync(
            status,
            priority,
            assignee,
            companyId,
            company,
            customerId,
            updatedFrom,
            updatedTo,
            search,
            sortBy,
            sortDirection,
            cancellationToken));

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await ticketService.GetTicketByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTicketRequest request, CancellationToken cancellationToken)
        => ToActionResult(await ticketService.CreateTicketAsync(request, cancellationToken));

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTicketRequest request, CancellationToken cancellationToken)
        => ToActionResult(await ticketService.UpdateTicketAsync(id, request, cancellationToken));

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        => ToActionResult(await ticketService.DeleteTicketAsync(id, cancellationToken));

    private ObjectResult ToActionResult<T>(ServiceResult<T> result)
        => StatusCode(result.StatusCode, new ApiResponse<object>
        {
            Success = result.Success,
            Data = result.Data,
            Message = result.Message
        });
}

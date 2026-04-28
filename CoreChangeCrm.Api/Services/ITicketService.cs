using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Tickets;

namespace CoreChangeCrm.Api.Services;

public interface ITicketService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllTicketsAsync(
        string? status,
        string? priority,
        string? assignee,
        Guid? companyId,
        string? company,
        Guid? customerId,
        DateTime? updatedFrom,
        DateTime? updatedTo,
        string? search,
        string? sortBy,
        string? sortDirection,
        CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetTicketByIdAsync(Guid ticketId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateTicketAsync(CreateTicketRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateTicketAsync(Guid ticketId, UpdateTicketRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteTicketAsync(Guid ticketId, CancellationToken cancellationToken = default);
}

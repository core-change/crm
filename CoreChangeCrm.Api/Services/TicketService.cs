using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Tickets;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class TicketService(IUserRepository userRepository) : ITicketService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllTicketsAsync(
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
        CancellationToken cancellationToken = default)
    {
        if (updatedFrom.HasValue && updatedTo.HasValue && updatedFrom.Value > updatedTo.Value)
        {
            return ServiceResult<IEnumerable<JsonObject>>.Fail("updatedFrom must be before or equal to updatedTo.");
        }

        var tickets = await userRepository.GetAllTicketsAsync(
            NormalizeFilter(status),
            NormalizeFilter(priority),
            NormalizeFilter(assignee),
            companyId,
            NormalizeFilter(company),
            customerId,
            updatedFrom,
            updatedTo,
            NormalizeFilter(search),
            sortBy,
            sortDirection,
            cancellationToken);

        return ServiceResult<IEnumerable<JsonObject>>.Ok(tickets.Select(ToResponse).ToList(), "Tickets retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetTicketByIdAsync(Guid ticketId, CancellationToken cancellationToken = default)
    {
        var ticket = await userRepository.GetTicketByIdAsync(ticketId, cancellationToken);
        if (ticket is null)
        {
            return ServiceResult<JsonObject>.Fail("Ticket not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(ticket), "Ticket retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateTicketAsync(CreateTicketRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var now = DateTime.Now;
        var ticket = ApplyRequest(
            new Ticket
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Company.Id,
                Company = normalized.Data.Company,
                CustomerId = normalized.Data.Customer.Id,
                Customer = normalized.Data.Customer,
                CreatedAt = now,
                UpdatedAt = request.UpdatedAt ?? now
            },
            request,
            useRequestUpdatedAt: true);

        await userRepository.AddTicketAsync(ticket, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(ticket), "Ticket created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateTicketAsync(Guid ticketId, UpdateTicketRequest request, CancellationToken cancellationToken = default)
    {
        var ticket = await userRepository.GetTicketByIdAsync(ticketId, cancellationToken);
        if (ticket is null)
        {
            return ServiceResult<JsonObject>.Fail("Ticket not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(request.CustomerId, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        ticket.CompanyId = normalized.Data!.Company.Id;
        ticket.Company = normalized.Data.Company;
        ticket.CustomerId = normalized.Data.Customer.Id;
        ticket.Customer = normalized.Data.Customer;
        ApplyRequest(ticket, request);

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(ticket), "Ticket updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteTicketAsync(Guid ticketId, CancellationToken cancellationToken = default)
    {
        var ticket = await userRepository.GetTicketByIdAsync(ticketId, cancellationToken);
        if (ticket is null)
        {
            return ServiceResult<object>.Fail("Ticket not found.", StatusCodes.Status404NotFound);
        }

        ticket.IsDeleted = true;
        ticket.DeletedAt = DateTime.Now;
        ticket.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { ticketId = ticket.Id }, "Ticket deleted successfully.");
    }

    private async Task<ServiceResult<(Company Company, Customer Customer)>> NormalizeAsync(Guid customerId, CancellationToken cancellationToken)
    {
        if (customerId == Guid.Empty)
        {
            return ServiceResult<(Company, Customer)>.Fail("customerId is required.");
        }

        var customer = await userRepository.GetCustomerByIdAsync(customerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<(Company, Customer)>.Fail("The selected customer does not exist.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<(Company, Customer)>.Ok((customer.Company, customer));
    }

    private static Ticket ApplyRequest(Ticket ticket, CreateTicketRequest request, bool useRequestUpdatedAt = false)
    {
        ticket.Subject = request.Subject.Trim();
        ticket.IssueType = request.IssueType?.Trim() ?? string.Empty;
        ticket.Description = request.Description?.Trim() ?? string.Empty;
        ticket.Status = request.Status.Trim();
        ticket.Priority = request.Priority.Trim();
        ticket.Assignee = request.Assignee.Trim();
        if (!string.IsNullOrWhiteSpace(request.CreatedBy))
        {
            ticket.CreatedBy = request.CreatedBy.Trim();
        }

        ticket.UpdatedAt = useRequestUpdatedAt && request.UpdatedAt.HasValue ? request.UpdatedAt.Value : DateTime.Now;
        return ticket;
    }

    private static Ticket ApplyRequest(Ticket ticket, UpdateTicketRequest request)
        => ApplyRequest(ticket, new CreateTicketRequest
        {
            CustomerId = request.CustomerId,
            Subject = request.Subject,
            IssueType = request.IssueType,
            Description = request.Description,
            Status = request.Status,
            Priority = request.Priority,
            Assignee = request.Assignee,
            UpdatedAt = request.UpdatedAt,
            CreatedBy = string.IsNullOrWhiteSpace(request.CreatedBy) ? ticket.CreatedBy : request.CreatedBy
        }, useRequestUpdatedAt: request.UpdatedAt.HasValue);

    private static string? NormalizeFilter(string? value)
        => string.IsNullOrWhiteSpace(value) || value.Equals("All", StringComparison.OrdinalIgnoreCase) ? null : value.Trim();

    private static JsonObject ToResponse(Ticket ticket)
        => new()
        {
            ["id"] = ticket.Id.ToString(),
            ["company"] = ticket.Company.Name,
            ["customerId"] = ticket.CustomerId.ToString(),
            ["subject"] = ticket.Subject,
            ["issueType"] = ticket.IssueType,
            ["description"] = ticket.Description,
            ["status"] = ticket.Status,
            ["priority"] = ticket.Priority,
            ["assignee"] = ticket.Assignee,
            ["createdBy"] = ticket.CreatedBy,
            ["createdAt"] = ticket.CreatedAt,
            ["updatedAt"] = ticket.UpdatedAt
        };
}

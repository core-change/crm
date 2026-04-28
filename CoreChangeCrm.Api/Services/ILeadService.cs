using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Leads;

namespace CoreChangeCrm.Api.Services;

public interface ILeadService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllLeadsAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetLeadByIdAsync(Guid leadId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateLeadAsync(CreateLeadRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateLeadAsync(Guid leadId, UpdateLeadRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteLeadAsync(Guid leadId, CancellationToken cancellationToken = default);
}

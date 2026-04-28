using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.LeadStages;

namespace CoreChangeCrm.Api.Services;

public interface ILeadStageService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllLeadStagesAsync(string? companyName, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateLeadStageAsync(CreateLeadStageRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateLeadStageAsync(Guid stageId, UpdateLeadStageRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteLeadStageAsync(Guid stageId, CancellationToken cancellationToken = default);

    Task<ServiceResult<IEnumerable<JsonObject>>> ReorderLeadStagesAsync(ReorderLeadStagesRequest request, CancellationToken cancellationToken = default);
}

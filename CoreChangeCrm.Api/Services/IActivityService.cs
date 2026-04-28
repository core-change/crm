using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Activities;

namespace CoreChangeCrm.Api.Services;

public interface IActivityService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllActivitiesAsync(
        DateTime? date,
        DateTime? startDate,
        DateTime? endDate,
        int? year,
        int? month,
        CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetActivityByIdAsync(Guid activityId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateActivityAsync(CreateActivityRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateActivityAsync(Guid activityId, UpdateActivityRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteActivityAsync(Guid activityId, CancellationToken cancellationToken = default);
}

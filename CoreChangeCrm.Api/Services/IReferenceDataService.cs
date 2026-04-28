using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;

namespace CoreChangeCrm.Api.Services;

public interface IReferenceDataService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetCompaniesAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<IEnumerable<JsonObject>>> GetRolesAsync(CancellationToken cancellationToken = default);
}

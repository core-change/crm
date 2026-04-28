using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Companies;

namespace CoreChangeCrm.Api.Services;

public interface ICompanyService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllCompaniesAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetCompanyByIdAsync(Guid companyId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateCompanyAsync(CreateCompanyRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateCompanyAsync(Guid companyId, UpdateCompanyRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> DeleteCompanyAsync(Guid companyId, CancellationToken cancellationToken = default);
}

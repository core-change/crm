using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Customers;

namespace CoreChangeCrm.Api.Services;

public interface ICustomerService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllCustomersAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetCustomerByIdAsync(Guid customerId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateCustomerAsync(CreateCustomerRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateCustomerAsync(Guid customerId, UpdateCustomerRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteCustomerAsync(Guid customerId, CancellationToken cancellationToken = default);
}

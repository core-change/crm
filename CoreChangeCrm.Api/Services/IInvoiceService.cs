using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Invoices;

namespace CoreChangeCrm.Api.Services;

public interface IInvoiceService
{
    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllInvoicesAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetInvoiceByIdAsync(Guid invoiceId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> DeleteInvoiceAsync(Guid invoiceId, CancellationToken cancellationToken = default);
}

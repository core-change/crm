using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Invoices;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CoreChangeCrm.Api.Services;

public class InvoiceService(IUserRepository userRepository) : IInvoiceService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllInvoicesAsync(CancellationToken cancellationToken = default)
    {
        var invoices = await userRepository.GetAllInvoicesAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(invoices.Select(ToResponse).ToList(), "Invoices retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetInvoiceByIdAsync(Guid invoiceId, CancellationToken cancellationToken = default)
    {
        var invoice = await userRepository.GetInvoiceByIdAsync(invoiceId, cancellationToken);
        if (invoice is null)
        {
            return ServiceResult<JsonObject>.Fail("Invoice not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(invoice), "Invoice retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateInvoiceAsync(CreateInvoiceRequest request, CancellationToken cancellationToken = default)
    {
        if (request.CustomerId == Guid.Empty)
        {
            return ServiceResult<JsonObject>.Fail("customerId is required.");
        }

        if (request.Items.Count == 0)
        {
            return ServiceResult<JsonObject>.Fail("At least one line item is required.");
        }

        var customer = await userRepository.GetCustomerByIdAsync(request.CustomerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<JsonObject>.Fail("The selected customer does not exist.", StatusCodes.Status404NotFound);
        }

        foreach (var item in request.Items)
        {
            if (string.IsNullOrWhiteSpace(item.Label))
            {
                return ServiceResult<JsonObject>.Fail("Each line item must include a label.");
            }

            if (item.Quantity <= 0)
            {
                return ServiceResult<JsonObject>.Fail("Each line item must have a quantity greater than 0.");
            }

            if (item.Price <= 0)
            {
                return ServiceResult<JsonObject>.Fail("Each line item must have a price greater than 0.");
            }
        }

        var existingInvoiceNumbers = await userRepository.GetAllInvoiceNumbersAsync(cancellationToken);
        var nextInvoiceNumber = GetNextInvoiceNumber(existingInvoiceNumbers);
        var now = DateTime.Now;

        var invoice = new Invoice
        {
            Id = Guid.NewGuid(),
            InvoiceNumber = nextInvoiceNumber,
            CompanyId = customer.CompanyId,
            Company = customer.Company,
            CustomerId = customer.Id,
            Customer = customer,
            InvoiceDate = request.InvoiceDate.Date,
            DueDate = request.DueDate.Date,
            VatRate = request.VatRate,
            Status = request.Status.Trim(),
            PdfUrl = "generated-client-side",
            CreatedBy = request.CreatedBy?.Trim() ?? string.Empty,
            CreatedAt = now,
            UpdatedAt = now
        };

        invoice.Items = request.Items.Select(item => new InvoiceLineItem
        {
            Id = Guid.NewGuid(),
            InvoiceId = invoice.Id,
            Label = item.Label.Trim(),
            Quantity = item.Quantity,
            Price = item.Price,
            Total = item.Quantity * item.Price
        }).ToList();
        invoice.Amount = invoice.Items.Sum(item => item.Total);

        try
        {
            await userRepository.AddInvoiceAsync(invoice, cancellationToken);
            await userRepository.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (IsDuplicateInvoiceNumberError(exception))
        {
            return ServiceResult<JsonObject>.Fail(
                "Invoice number conflict detected. Please try creating the invoice again.",
                StatusCodes.Status409Conflict);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(invoice), "Invoice created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<object>> DeleteInvoiceAsync(Guid invoiceId, CancellationToken cancellationToken = default)
    {
        var invoice = await userRepository.GetInvoiceByIdAsync(invoiceId, cancellationToken);
        if (invoice is null)
        {
            return ServiceResult<object>.Fail("Invoice not found.", StatusCodes.Status404NotFound);
        }

        invoice.IsDeleted = true;
        invoice.DeletedAt = DateTime.Now;
        invoice.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { invoiceId = invoice.Id }, "Invoice deleted successfully.");
    }

    private static string GetNextInvoiceNumber(IEnumerable<string> invoiceNumbers)
    {
        const int startingSequence = 1000;

        var maxNumber = invoiceNumbers
            .Select(invoiceNumber =>
            {
                var digits = new string(invoiceNumber.Where(char.IsDigit).ToArray());
                return int.TryParse(digits, out var parsed) ? parsed : startingSequence;
            })
            .DefaultIfEmpty(startingSequence)
            .Max();

        return $"inv-{maxNumber + 1}";
    }

    private static bool IsDuplicateInvoiceNumberError(DbUpdateException exception)
        => exception.InnerException?.Message.Contains("duplicate key", StringComparison.OrdinalIgnoreCase) == true
           && exception.InnerException.Message.Contains("Invoices", StringComparison.OrdinalIgnoreCase);

    private static JsonObject ToResponse(Invoice invoice)
        => new()
        {
            ["recordId"] = invoice.Id.ToString(),
            ["id"] = invoice.InvoiceNumber,
            ["company"] = invoice.Company.Name,
            ["customerId"] = invoice.CustomerId.ToString(),
            ["amount"] = invoice.Amount,
            ["invoiceDate"] = invoice.InvoiceDate.ToString("yyyy-MM-dd"),
            ["vatRate"] = invoice.VatRate,
            ["status"] = invoice.Status,
            ["dueDate"] = invoice.DueDate.ToString("yyyy-MM-dd"),
            ["pdfUrl"] = invoice.PdfUrl,
            ["createdBy"] = invoice.CreatedBy,
            ["createdAt"] = invoice.CreatedAt,
            ["items"] = new JsonArray(invoice.Items
                .OrderBy(item => item.Label)
                .Select(item => new JsonObject
                {
                    ["label"] = item.Label,
                    ["quantity"] = item.Quantity,
                    ["price"] = item.Price,
                    ["total"] = item.Total
                })
                .ToArray())
        };
}

using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Customers;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class CustomerService(IUserRepository userRepository) : ICustomerService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllCustomersAsync(CancellationToken cancellationToken = default)
    {
        var customers = await userRepository.GetAllCustomersAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(customers.Select(ToResponse).ToList(), "Customers retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetCustomerByIdAsync(Guid customerId, CancellationToken cancellationToken = default)
    {
        var customer = await userRepository.GetCustomerByIdAsync(customerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<JsonObject>.Fail("Customer not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(customer), "Customer retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateCustomerAsync(CreateCustomerRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(request.Company, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var customer = ApplyRequest(
            new Customer
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Id,
                Company = normalized.Data,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            },
            request);

        await userRepository.AddCustomerAsync(customer, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(customer), "Customer created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateCustomerAsync(Guid customerId, UpdateCustomerRequest request, CancellationToken cancellationToken = default)
    {
        var customer = await userRepository.GetCustomerByIdAsync(customerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<JsonObject>.Fail("Customer not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(request.Company, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        customer.CompanyId = normalized.Data!.Id;
        customer.Company = normalized.Data;
        ApplyRequest(customer, request);
        customer.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(customer), "Customer updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteCustomerAsync(Guid customerId, CancellationToken cancellationToken = default)
    {
        var customer = await userRepository.GetCustomerByIdAsync(customerId, cancellationToken);
        if (customer is null)
        {
            return ServiceResult<object>.Fail("Customer not found.", StatusCodes.Status404NotFound);
        }

        customer.IsDeleted = true;
        customer.DeletedAt = DateTime.Now;
        customer.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { customerId = customer.Id }, "Customer deleted successfully.");
    }

    private async Task<ServiceResult<Company>> NormalizeAsync(string? companyName, CancellationToken cancellationToken)
    {
        var trimmedCompanyName = companyName?.Trim();
        if (string.IsNullOrWhiteSpace(trimmedCompanyName))
        {
            return ServiceResult<Company>.Fail("company is required.");
        }

        var company = await userRepository.GetCompanyByNameAsync(trimmedCompanyName, cancellationToken);
        if (company is null)
        {
            return ServiceResult<Company>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<Company>.Ok(company);
    }

    private static Customer ApplyRequest(Customer customer, CreateCustomerRequest request)
    {
        customer.Name = request.Name.Trim();
        customer.Contact = request.Contact.Trim();
        customer.Phone = request.Phone?.Trim() ?? string.Empty;
        customer.Email = request.Email.Trim();
        customer.TechnicalContactPerson = request.TechnicalContactPerson?.Trim() ?? string.Empty;
        customer.TechnicalContactEmail = request.TechnicalContactEmail?.Trim() ?? string.Empty;
        customer.TechnicalContactPhoneNumber = request.TechnicalContactPhoneNumber?.Trim() ?? string.Empty;
        customer.Status = request.Status.Trim();
        customer.Industry = request.Industry?.Trim() ?? string.Empty;
        customer.Value = request.Value;
        customer.JoinedAt = request.JoinedAt == default ? DateTime.Now.Date : request.JoinedAt;
        customer.AddressLine1 = request.AddressLine1?.Trim() ?? string.Empty;
        customer.AddressLine2 = request.AddressLine2?.Trim() ?? string.Empty;
        customer.City = request.City?.Trim() ?? string.Empty;
        customer.State = request.State?.Trim() ?? string.Empty;
        customer.PostalCode = request.PostalCode?.Trim() ?? string.Empty;
        customer.Country = request.Country?.Trim() ?? string.Empty;
        customer.BillingContact = request.BillingContact?.Trim() ?? string.Empty;
        customer.BillingEmail = request.BillingEmail?.Trim() ?? string.Empty;
        customer.InstallationAddress = request.InstallationAddress?.Trim() ?? string.Empty;
        customer.BillingAddress = request.BillingAddress?.Trim() ?? string.Empty;
        customer.InvoiceEmail = request.InvoiceEmail?.Trim() ?? string.Empty;
        customer.LicenseAgreement = request.LicenseAgreement?.Trim() ?? string.Empty;
        customer.SmsCostInclOre = request.SmsCostInclOre;
        customer.PremiumSmsProfitPercent = request.PremiumSmsProfitPercent;
        customer.CleancashPeriod = request.CleancashPeriod?.Trim() ?? string.Empty;
        customer.CleancashStartDate = request.CleancashStartDate;
        customer.MoblinkGuid = request.MoblinkGuid?.Trim() ?? string.Empty;
        customer.VatNumber = request.VatNumber?.Trim() ?? string.Empty;
        customer.PaymentTerms = request.PaymentTerms?.Trim() ?? string.Empty;
        customer.SmsNumber = request.SmsNumber?.Trim() ?? string.Empty;
        customer.SmsOptIn = request.SmsOptIn;
        customer.SmsEnabled = request.SmsEnabled;
        customer.PortalAccess = request.PortalAccess;
        customer.PreferredLanguage = request.PreferredLanguage?.Trim() ?? string.Empty;
        customer.Timezone = request.Timezone?.Trim() ?? string.Empty;
        customer.InternalNotes = request.InternalNotes?.Trim() ?? string.Empty;
        customer.CreatedBy = request.CreatedBy?.Trim() ?? customer.CreatedBy;

        return customer;
    }

    private static Customer ApplyRequest(Customer customer, UpdateCustomerRequest request)
        => ApplyRequest(customer, new CreateCustomerRequest
        {
            Company = request.Company,
            Name = request.Name,
            Contact = request.Contact,
            Phone = request.Phone,
            Email = request.Email,
            TechnicalContactPerson = request.TechnicalContactPerson,
            TechnicalContactEmail = request.TechnicalContactEmail,
            TechnicalContactPhoneNumber = request.TechnicalContactPhoneNumber,
            Status = request.Status,
            Industry = request.Industry,
            Value = request.Value,
            JoinedAt = request.JoinedAt,
            AddressLine1 = request.AddressLine1,
            AddressLine2 = request.AddressLine2,
            City = request.City,
            State = request.State,
            PostalCode = request.PostalCode,
            Country = request.Country,
            BillingContact = request.BillingContact,
            BillingEmail = request.BillingEmail,
            InstallationAddress = request.InstallationAddress,
            BillingAddress = request.BillingAddress,
            InvoiceEmail = request.InvoiceEmail,
            LicenseAgreement = request.LicenseAgreement,
            SmsCostInclOre = request.SmsCostInclOre,
            PremiumSmsProfitPercent = request.PremiumSmsProfitPercent,
            CleancashPeriod = request.CleancashPeriod,
            CleancashStartDate = request.CleancashStartDate,
            MoblinkGuid = request.MoblinkGuid,
            VatNumber = request.VatNumber,
            PaymentTerms = request.PaymentTerms,
            SmsNumber = request.SmsNumber,
            SmsOptIn = request.SmsOptIn,
            SmsEnabled = request.SmsEnabled,
            PortalAccess = request.PortalAccess,
            PreferredLanguage = request.PreferredLanguage,
            Timezone = request.Timezone,
            InternalNotes = request.InternalNotes,
            CreatedBy = request.CreatedBy
        });

    private static JsonObject ToResponse(Customer customer)
        => new()
        {
            ["id"] = customer.Id.ToString(),
            ["company"] = customer.Company.Name,
            ["name"] = customer.Name,
            ["contact"] = customer.Contact,
            ["phone"] = customer.Phone,
            ["email"] = customer.Email,
            ["technicalContactPerson"] = customer.TechnicalContactPerson,
            ["technicalContactEmail"] = customer.TechnicalContactEmail,
            ["technicalContactPhoneNumber"] = customer.TechnicalContactPhoneNumber,
            ["status"] = customer.Status,
            ["industry"] = customer.Industry,
            ["value"] = customer.Value,
            ["joinedAt"] = customer.JoinedAt,
            ["addressLine1"] = customer.AddressLine1,
            ["addressLine2"] = customer.AddressLine2,
            ["city"] = customer.City,
            ["state"] = customer.State,
            ["postalCode"] = customer.PostalCode,
            ["country"] = customer.Country,
            ["billingContact"] = customer.BillingContact,
            ["billingEmail"] = customer.BillingEmail,
            ["installationAddress"] = customer.InstallationAddress,
            ["billingAddress"] = customer.BillingAddress,
            ["invoiceEmail"] = customer.InvoiceEmail,
            ["licenseAgreement"] = customer.LicenseAgreement,
            ["smsCostInclOre"] = customer.SmsCostInclOre,
            ["premiumSmsProfitPercent"] = customer.PremiumSmsProfitPercent,
            ["cleancashPeriod"] = customer.CleancashPeriod,
            ["cleancashStartDate"] = customer.CleancashStartDate,
            ["moblinkGuid"] = customer.MoblinkGuid,
            ["vatNumber"] = customer.VatNumber,
            ["paymentTerms"] = customer.PaymentTerms,
            ["smsNumber"] = customer.SmsNumber,
            ["smsOptIn"] = customer.SmsOptIn,
            ["smsEnabled"] = customer.SmsEnabled,
            ["portalAccess"] = customer.PortalAccess,
            ["preferredLanguage"] = customer.PreferredLanguage,
            ["timezone"] = customer.Timezone,
            ["internalNotes"] = customer.InternalNotes,
            ["createdBy"] = customer.CreatedBy,
            ["createdAt"] = customer.CreatedAt,
            ["updatedAt"] = customer.UpdatedAt
        };
}

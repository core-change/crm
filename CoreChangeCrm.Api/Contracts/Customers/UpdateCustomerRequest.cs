using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Customers;

public class UpdateCustomerRequest
{
    [Required]
    public string Company { get; set; } = string.Empty;

    [Required]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string Contact { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    public string TechnicalContactPerson { get; set; } = string.Empty;

    public string TechnicalContactEmail { get; set; } = string.Empty;

    public string TechnicalContactPhoneNumber { get; set; } = string.Empty;

    [Required]
    public string Status { get; set; } = string.Empty;

    public string Industry { get; set; } = string.Empty;

    public decimal Value { get; set; }

    public DateTime JoinedAt { get; set; }

    public string AddressLine1 { get; set; } = string.Empty;

    public string AddressLine2 { get; set; } = string.Empty;

    public string City { get; set; } = string.Empty;

    public string State { get; set; } = string.Empty;

    public string PostalCode { get; set; } = string.Empty;

    public string Country { get; set; } = string.Empty;

    public string BillingContact { get; set; } = string.Empty;

    public string BillingEmail { get; set; } = string.Empty;

    public string InstallationAddress { get; set; } = string.Empty;

    public string BillingAddress { get; set; } = string.Empty;

    public string InvoiceEmail { get; set; } = string.Empty;

    public string LicenseAgreement { get; set; } = string.Empty;

    public decimal SmsCostInclOre { get; set; }

    public decimal PremiumSmsProfitPercent { get; set; }

    public string CleancashPeriod { get; set; } = string.Empty;

    public DateTime? CleancashStartDate { get; set; }

    public string MoblinkGuid { get; set; } = string.Empty;

    public string VatNumber { get; set; } = string.Empty;

    public string PaymentTerms { get; set; } = string.Empty;

    public string SmsNumber { get; set; } = string.Empty;

    public bool SmsOptIn { get; set; }

    public bool SmsEnabled { get; set; }

    public bool PortalAccess { get; set; }

    public string PreferredLanguage { get; set; } = string.Empty;

    public string Timezone { get; set; } = string.Empty;

    public string InternalNotes { get; set; } = string.Empty;

    public string CreatedBy { get; set; } = string.Empty;
}

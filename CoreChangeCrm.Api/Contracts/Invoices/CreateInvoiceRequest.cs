using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Invoices;

public class CreateInvoiceRequest
{
    public Guid CustomerId { get; set; }

    public DateTime InvoiceDate { get; set; }

    public DateTime DueDate { get; set; }

    [Range(0, 100)]
    public int VatRate { get; set; }

    [Required]
    public string Status { get; set; } = string.Empty;

    public string CreatedBy { get; set; } = string.Empty;

    [MinLength(1)]
    public List<CreateInvoiceLineItemRequest> Items { get; set; } = [];
}

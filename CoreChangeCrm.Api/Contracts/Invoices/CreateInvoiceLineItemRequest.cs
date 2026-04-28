using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.Invoices;

public class CreateInvoiceLineItemRequest
{
    [Required]
    public string Label { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal Price { get; set; }
}

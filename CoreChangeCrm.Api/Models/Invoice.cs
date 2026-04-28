namespace CoreChangeCrm.Api.Models;

public class Invoice
{
    public Guid Id { get; set; }

    public string InvoiceNumber { get; set; } = string.Empty;

    public Guid CompanyId { get; set; }

    public Company Company { get; set; } = null!;

    public Guid CustomerId { get; set; }

    public Customer Customer { get; set; } = null!;

    public decimal Amount { get; set; }

    public DateTime InvoiceDate { get; set; }

    public int VatRate { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime DueDate { get; set; }

    public string PdfUrl { get; set; } = string.Empty;

    public ICollection<InvoiceLineItem> Items { get; set; } = new List<InvoiceLineItem>();

    public string CreatedBy { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }

    public DateTime? DeletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime UpdatedAt { get; set; } = DateTime.Now;
}

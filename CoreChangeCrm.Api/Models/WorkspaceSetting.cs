namespace CoreChangeCrm.Api.Models;

public class WorkspaceSetting
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Subtitle { get; set; } = string.Empty;

    public string Timezone { get; set; } = string.Empty;

    public string Language { get; set; } = string.Empty;

    public string Currency { get; set; } = string.Empty;

    public string DateFormat { get; set; } = string.Empty;

    public string Theme { get; set; } = string.Empty;

    public string? LogoDataUrl { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.Now;

    public DateTime UpdatedAt { get; set; } = DateTime.Now;
}

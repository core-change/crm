using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.WorkspaceSettings;

public class UpdateWorkspaceSettingsRequest
{
    [Required]
    [MaxLength(150)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(250)]
    public string Subtitle { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Timezone { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    public string Language { get; set; } = string.Empty;

    [Required]
    [MaxLength(10)]
    public string Currency { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string DateFormat { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string Theme { get; set; } = string.Empty;

    public string? LogoDataUrl { get; set; }
}

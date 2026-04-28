using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.LeadStages;

public class CreateLeadStageRequest
{
    [Required]
    public string Company { get; set; } = string.Empty;

    [Required]
    public string Name { get; set; } = string.Empty;

    public int? Order { get; set; }
}

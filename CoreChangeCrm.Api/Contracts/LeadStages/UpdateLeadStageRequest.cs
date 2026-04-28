using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.LeadStages;

public class UpdateLeadStageRequest
{
    [Required]
    public string Name { get; set; } = string.Empty;
}

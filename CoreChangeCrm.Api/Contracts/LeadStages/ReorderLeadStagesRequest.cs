using System.ComponentModel.DataAnnotations;

namespace CoreChangeCrm.Api.Contracts.LeadStages;

public class ReorderLeadStagesRequest
{
    [Required]
    public string Company { get; set; } = string.Empty;

    [Required]
    public List<Guid> OrderedStageIds { get; set; } = [];
}

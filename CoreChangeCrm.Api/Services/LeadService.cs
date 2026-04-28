using System.Text.Json;
using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Leads;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class LeadService(IUserRepository userRepository) : ILeadService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllLeadsAsync(CancellationToken cancellationToken = default)
    {
        var leads = await userRepository.GetAllLeadsAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(leads.Select(ToResponse).ToList(), "Leads retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetLeadByIdAsync(Guid leadId, CancellationToken cancellationToken = default)
    {
        var lead = await userRepository.GetLeadByIdAsync(leadId, cancellationToken);
        if (lead is null)
        {
            return ServiceResult<JsonObject>.Fail("Lead not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(lead), "Lead retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateLeadAsync(CreateLeadRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = await NormalizeAsync(request.Company, request.Stage, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var lead = ApplyRequest(
            new Lead
            {
                Id = Guid.NewGuid(),
                CompanyId = normalized.Data!.Company.Id,
                Company = normalized.Data.Company,
                StageId = normalized.Data.Stage.Id,
                Stage = normalized.Data.Stage,
                CreatedBy = request.CreatedBy?.Trim() ?? string.Empty,
                CreatedAt = DateTime.Now,
                UpdatedAt = DateTime.Now
            },
            request);

        lead.ActivityJson = SerializeActivities([
            new LeadActivityItem
            {
                Id = $"{lead.Id}-a1",
                Action = "Lead created",
                CreatedAt = lead.CreatedAt,
                CreatedBy = string.IsNullOrWhiteSpace(lead.CreatedBy) ? "Admin" : lead.CreatedBy
            }
        ]);

        await userRepository.AddLeadAsync(lead, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(lead), "Lead created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateLeadAsync(Guid leadId, UpdateLeadRequest request, CancellationToken cancellationToken = default)
    {
        var lead = await userRepository.GetLeadByIdAsync(leadId, cancellationToken);
        if (lead is null)
        {
            return ServiceResult<JsonObject>.Fail("Lead not found.", StatusCodes.Status404NotFound);
        }

        var normalized = await NormalizeAsync(request.Company, request.Stage, cancellationToken);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var previousStageName = lead.Stage.Name;
        lead.CompanyId = normalized.Data!.Company.Id;
        lead.Company = normalized.Data.Company;
        lead.StageId = normalized.Data.Stage.Id;
        lead.Stage = normalized.Data.Stage;
        ApplyRequest(lead, request);
        lead.UpdatedAt = DateTime.Now;

        var activities = DeserializeActivities(lead.ActivityJson);
        activities.Insert(0, new LeadActivityItem
        {
            Id = $"{lead.Id}-{DateTime.Now.Ticks}",
            Action = previousStageName == lead.Stage.Name ? "Lead details updated" : $"Stage moved to {lead.Stage.Name}",
            CreatedAt = DateTime.Now,
            CreatedBy = string.IsNullOrWhiteSpace(lead.CreatedBy) ? "Admin" : lead.CreatedBy
        });
        lead.ActivityJson = SerializeActivities(activities);

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(lead), "Lead updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteLeadAsync(Guid leadId, CancellationToken cancellationToken = default)
    {
        var lead = await userRepository.GetLeadByIdAsync(leadId, cancellationToken);
        if (lead is null)
        {
            return ServiceResult<object>.Fail("Lead not found.", StatusCodes.Status404NotFound);
        }

        lead.IsDeleted = true;
        lead.DeletedAt = DateTime.Now;
        lead.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { leadId = lead.Id }, "Lead deleted successfully.");
    }

    private async Task<ServiceResult<(Company Company, LeadStage Stage)>> NormalizeAsync(
        string? companyName,
        string? stageName,
        CancellationToken cancellationToken)
    {
        var trimmedCompanyName = companyName?.Trim();
        if (string.IsNullOrWhiteSpace(trimmedCompanyName))
        {
            return ServiceResult<(Company, LeadStage)>.Fail("company is required.");
        }

        var company = await userRepository.GetCompanyByNameAsync(trimmedCompanyName, cancellationToken);
        if (company is null)
        {
            return ServiceResult<(Company, LeadStage)>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
        }

        var trimmedStageName = stageName?.Trim();
        if (string.IsNullOrWhiteSpace(trimmedStageName))
        {
            return ServiceResult<(Company, LeadStage)>.Fail("stage is required.");
        }

        var stage = await userRepository.GetLeadStageByNameAsync(company.Id, trimmedStageName, cancellationToken);
        if (stage is null)
        {
            return ServiceResult<(Company, LeadStage)>.Fail("The selected stage does not exist.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<(Company, LeadStage)>.Ok((company, stage));
    }

    private static Lead ApplyRequest(Lead lead, CreateLeadRequest request)
    {
        lead.CompanyName = request.CompanyName.Trim();
        lead.Contact = request.Contact?.Trim() ?? string.Empty;
        lead.Email = request.Email?.Trim() ?? string.Empty;
        lead.Phone = request.Phone?.Trim() ?? string.Empty;
        lead.Industry = request.Industry?.Trim() ?? string.Empty;
        lead.Source = request.Source.Trim();
        lead.Value = request.Value;
        lead.Notes = request.Notes?.Trim() ?? string.Empty;
        if (!string.IsNullOrWhiteSpace(request.CreatedBy))
        {
            lead.CreatedBy = request.CreatedBy.Trim();
        }

        return lead;
    }

    private static Lead ApplyRequest(Lead lead, UpdateLeadRequest request)
        => ApplyRequest(lead, new CreateLeadRequest
        {
            CompanyName = request.CompanyName,
            Contact = request.Contact,
            Email = request.Email,
            Phone = request.Phone,
            Industry = request.Industry,
            Source = request.Source,
            Stage = request.Stage,
            Value = request.Value,
            Company = request.Company,
            Notes = request.Notes,
            CreatedBy = lead.CreatedBy
        });

    private static JsonObject ToResponse(Lead lead)
    {
        var activity = new JsonArray();
        foreach (var item in DeserializeActivities(lead.ActivityJson))
        {
            activity.Add(new JsonObject
            {
                ["id"] = item.Id,
                ["action"] = item.Action,
                ["createdAt"] = item.CreatedAt,
                ["createdBy"] = item.CreatedBy
            });
        }

        return new JsonObject
        {
            ["id"] = lead.Id.ToString(),
            ["companyName"] = lead.CompanyName,
            ["contact"] = lead.Contact,
            ["email"] = lead.Email,
            ["phone"] = lead.Phone,
            ["industry"] = lead.Industry,
            ["source"] = lead.Source,
            ["stage"] = lead.Stage.Name,
            ["stageId"] = lead.StageId.ToString(),
            ["value"] = lead.Value,
            ["company"] = lead.Company.Name,
            ["notes"] = lead.Notes,
            ["activity"] = activity,
            ["createdBy"] = lead.CreatedBy,
            ["createdAt"] = lead.CreatedAt,
            ["updatedAt"] = lead.UpdatedAt
        };
    }

    private static List<LeadActivityItem> DeserializeActivities(string? activityJson)
    {
        if (string.IsNullOrWhiteSpace(activityJson))
        {
            return [];
        }

        try
        {
            return JsonSerializer.Deserialize<List<LeadActivityItem>>(activityJson) ?? [];
        }
        catch
        {
            return [];
        }
    }

    private static string SerializeActivities(List<LeadActivityItem> activities)
        => JsonSerializer.Serialize(activities);

    private sealed class LeadActivityItem
    {
        public string Id { get; set; } = string.Empty;

        public string Action { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public string CreatedBy { get; set; } = string.Empty;
    }
}

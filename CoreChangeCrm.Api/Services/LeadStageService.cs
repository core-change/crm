using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.LeadStages;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class LeadStageService(IUserRepository userRepository) : ILeadStageService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllLeadStagesAsync(string? companyName, CancellationToken cancellationToken = default)
    {
        var stages = await userRepository.GetAllLeadStagesAsync(cancellationToken);

        if (!string.IsNullOrWhiteSpace(companyName))
        {
            stages = stages
                .Where(stage => string.Equals(stage.Company.Name, companyName.Trim(), StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        return ServiceResult<IEnumerable<JsonObject>>.Ok(stages.Select(ToResponse).ToList(), "Lead stages retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateLeadStageAsync(CreateLeadStageRequest request, CancellationToken cancellationToken = default)
    {
        var company = await userRepository.GetCompanyByNameAsync(request.Company.Trim(), cancellationToken);
        if (company is null)
        {
            return ServiceResult<JsonObject>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            return ServiceResult<JsonObject>.Fail("Stage name is required.");
        }

        var existing = await userRepository.GetLeadStageByNameAsync(company.Id, trimmedName, cancellationToken);
        if (existing is not null)
        {
            return ServiceResult<JsonObject>.Fail("Stage name must be unique.", StatusCodes.Status409Conflict);
        }

        var companyStages = (await userRepository.GetAllLeadStagesAsync(cancellationToken))
            .Where(stage => stage.CompanyId == company.Id)
            .OrderBy(stage => stage.Order)
            .ToList();

        var stage = new LeadStage
        {
            Id = Guid.NewGuid(),
            CompanyId = company.Id,
            Company = company,
            Name = trimmedName,
            Order = request.Order ?? (companyStages.LastOrDefault()?.Order ?? 0) + 1,
            CreatedAt = DateTime.Now,
            UpdatedAt = DateTime.Now
        };

        await userRepository.AddLeadStageAsync(stage, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(stage), "Lead stage created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateLeadStageAsync(Guid stageId, UpdateLeadStageRequest request, CancellationToken cancellationToken = default)
    {
        var stage = await userRepository.GetLeadStageByIdAsync(stageId, cancellationToken);
        if (stage is null)
        {
            return ServiceResult<JsonObject>.Fail("Lead stage not found.", StatusCodes.Status404NotFound);
        }

        var trimmedName = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            return ServiceResult<JsonObject>.Fail("Stage name is required.");
        }

        var existing = await userRepository.GetLeadStageByNameAsync(stage.CompanyId, trimmedName, cancellationToken);
        if (existing is not null && existing.Id != stage.Id)
        {
            return ServiceResult<JsonObject>.Fail("Stage name must be unique.", StatusCodes.Status409Conflict);
        }

        stage.Name = trimmedName;
        stage.UpdatedAt = DateTime.Now;
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(stage), "Lead stage updated successfully.");
    }

    public async Task<ServiceResult<object>> DeleteLeadStageAsync(Guid stageId, CancellationToken cancellationToken = default)
    {
        var stage = await userRepository.GetLeadStageByIdAsync(stageId, cancellationToken);
        if (stage is null)
        {
            return ServiceResult<object>.Fail("Lead stage not found.", StatusCodes.Status404NotFound);
        }

        var activeLeadCount = await userRepository.GetActiveLeadCountForStageAsync(stageId, cancellationToken);
        if (activeLeadCount > 0)
        {
            return ServiceResult<object>.Fail("Cannot delete stage with active leads.", StatusCodes.Status409Conflict);
        }

        stage.IsDeleted = true;
        stage.DeletedAt = DateTime.Now;
        stage.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { stageId = stage.Id }, "Lead stage deleted successfully.");
    }

    public async Task<ServiceResult<IEnumerable<JsonObject>>> ReorderLeadStagesAsync(
        ReorderLeadStagesRequest request,
        CancellationToken cancellationToken = default)
    {
        var company = await userRepository.GetCompanyByNameAsync(request.Company.Trim(), cancellationToken);
        if (company is null)
        {
            return ServiceResult<IEnumerable<JsonObject>>.Fail("The selected company does not exist.", StatusCodes.Status404NotFound);
        }

        var stages = (await userRepository.GetAllLeadStagesAsync(cancellationToken))
            .Where(stage => stage.CompanyId == company.Id)
            .OrderBy(stage => stage.Order)
            .ToList();

        var ids = request.OrderedStageIds.Distinct().ToList();
        if (ids.Count != stages.Count || stages.Any(stage => !ids.Contains(stage.Id)))
        {
            return ServiceResult<IEnumerable<JsonObject>>.Fail("The submitted stage order is invalid.");
        }

        var orderMap = ids
            .Select((id, index) => new { id, order = index + 1 })
            .ToDictionary(item => item.id, item => item.order);

        foreach (var stage in stages)
        {
            stage.Order = orderMap[stage.Id];
            stage.UpdatedAt = DateTime.Now;
        }

        await userRepository.SaveChangesAsync(cancellationToken);

        var orderedStages = stages.OrderBy(stage => stage.Order).Select(ToResponse).ToList();
        return ServiceResult<IEnumerable<JsonObject>>.Ok(orderedStages, "Lead stages reordered successfully.");
    }

    private static JsonObject ToResponse(LeadStage stage)
        => new()
        {
            ["id"] = stage.Id.ToString(),
            ["name"] = stage.Name,
            ["order"] = stage.Order,
            ["companyId"] = stage.CompanyId.ToString(),
            ["company"] = stage.Company.Name,
            ["createdAt"] = stage.CreatedAt,
            ["updatedAt"] = stage.UpdatedAt
        };
}

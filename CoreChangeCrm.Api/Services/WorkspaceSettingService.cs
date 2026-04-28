using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.WorkspaceSettings;
using CoreChangeCrm.Api.Data;
using CoreChangeCrm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CoreChangeCrm.Api.Services;

public class WorkspaceSettingService(AppDbContext dbContext) : IWorkspaceSettingService
{
    private static readonly Guid DefaultWorkspaceSettingId = Guid.Parse("8b11c4ce-4b87-4f8b-aa8b-6f72671bc5ab");

    public async Task<ServiceResult<JsonObject>> GetWorkspaceSettingsAsync(CancellationToken cancellationToken = default)
    {
        var settings = await GetOrCreateWorkspaceSettingsAsync(cancellationToken);
        return ServiceResult<JsonObject>.Ok(ToResponse(settings), "Workspace settings retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> UpdateWorkspaceSettingsAsync(
        UpdateWorkspaceSettingsRequest request,
        CancellationToken cancellationToken = default)
    {
        var settings = await GetOrCreateWorkspaceSettingsAsync(cancellationToken);

        settings.Name = request.Name.Trim();
        settings.Subtitle = request.Subtitle.Trim();
        settings.Timezone = request.Timezone.Trim();
        settings.Language = request.Language.Trim();
        settings.Currency = request.Currency.Trim();
        settings.DateFormat = request.DateFormat.Trim();
        settings.Theme = request.Theme.Trim();
        settings.LogoDataUrl = string.IsNullOrWhiteSpace(request.LogoDataUrl) ? null : request.LogoDataUrl.Trim();
        settings.UpdatedAt = DateTime.Now;

        await dbContext.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(settings), "Workspace settings updated successfully.");
    }

    private async Task<WorkspaceSetting> GetOrCreateWorkspaceSettingsAsync(CancellationToken cancellationToken)
    {
        var settings = await dbContext.WorkspaceSettings.FirstOrDefaultAsync(cancellationToken);
        if (settings is not null)
        {
            return settings;
        }

        settings = new WorkspaceSetting
        {
            Id = DefaultWorkspaceSettingId,
            Name = "CoreChange CRM",
            Subtitle = "Premium company workspace",
            Timezone = "Europe/Stockholm",
            Language = "en",
            Currency = "SEK",
            DateFormat = "DD/MM/YYYY",
            Theme = "dark",
            CreatedAt = DateTime.Now,
            UpdatedAt = DateTime.Now
        };

        await dbContext.WorkspaceSettings.AddAsync(settings, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        return settings;
    }

    private static JsonObject ToResponse(WorkspaceSetting settings)
        => new()
        {
            ["name"] = settings.Name,
            ["subtitle"] = settings.Subtitle,
            ["timezone"] = settings.Timezone,
            ["language"] = settings.Language,
            ["currency"] = settings.Currency,
            ["dateFormat"] = settings.DateFormat,
            ["theme"] = settings.Theme,
            ["logoDataUrl"] = settings.LogoDataUrl,
            ["updatedAt"] = settings.UpdatedAt
        };
}

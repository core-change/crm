using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class ReferenceDataService(IUserRepository userRepository) : IReferenceDataService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetCompaniesAsync(CancellationToken cancellationToken = default)
    {
        var companies = await userRepository.GetAllCompaniesAsync(cancellationToken);
        var data = companies.Select(company => new JsonObject
        {
            ["id"] = company.Id.ToString(),
            ["name"] = company.Name,
            ["description"] = company.Description,
            ["accent"] = company.Accent
        }).ToList();

        return ServiceResult<IEnumerable<JsonObject>>.Ok(data, "Companies retrieved successfully.");
    }

    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetRolesAsync(CancellationToken cancellationToken = default)
    {
        var roles = await userRepository.GetAllRolesAsync(cancellationToken);
        var data = roles.Select(role => new JsonObject
        {
            ["id"] = role.Id.ToString(),
            ["name"] = role.Name,
            ["description"] = role.Description,
            ["permissions"] = BuildPermissionsArray(role)
        }).ToList();

        return ServiceResult<IEnumerable<JsonObject>>.Ok(data, "Roles retrieved successfully.");
    }

    private static JsonArray BuildPermissionsArray(Models.Role role)
    {
        var permissions = new JsonArray();
        foreach (var permission in role.Permissions.OrderBy(permission => permission.Module))
        {
            permissions.Add(new JsonObject
            {
                ["module"] = permission.Module,
                ["view"] = permission.View,
                ["create"] = permission.Create,
                ["edit"] = permission.Edit,
                ["delete"] = permission.Delete
            });
        }

        return permissions;
    }
}

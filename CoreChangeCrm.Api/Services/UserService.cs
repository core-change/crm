using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Users;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;
using Microsoft.AspNetCore.Identity;

namespace CoreChangeCrm.Api.Services;

public class UserService(IUserRepository userRepository, IPasswordHasher<AppUser> passwordHasher) : IUserService
{
    public async Task<ServiceResult<JsonObject>> CreateUserAsync(CreateUserRequest request, CancellationToken cancellationToken = default)
    {
        var normalizedResult = NormalizePayload(request);
        if (!normalizedResult.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalizedResult.Message, normalizedResult.StatusCode);
        }

        var normalized = normalizedResult.Data!;
        var existingUser = await userRepository.GetByEmailAsync(normalized.Email, cancellationToken);
        if (existingUser is not null)
        {
            return ServiceResult<JsonObject>.Fail("A user with this email already exists.", StatusCodes.Status409Conflict);
        }

        var roles = await userRepository.GetRolesByNamesAsync(normalized.RoleNames, cancellationToken);
        if (roles.Count != normalized.RoleNames.Count)
        {
            return ServiceResult<JsonObject>.Fail("One or more roles do not exist in the database.");
        }

        var companies = await userRepository.GetCompaniesByNamesAsync(normalized.CompanyNames, cancellationToken);
        if (companies.Count != normalized.CompanyNames.Count)
        {
            return ServiceResult<JsonObject>.Fail("One or more companies do not exist in the database.");
        }

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Email = normalized.Email,
            IsActive = normalized.IsActive,
            PayloadJson = normalized.PayloadJson,
            CreatedAt = DateTime.Now,
            UpdatedAt = DateTime.Now
        };

        user.PasswordHash = passwordHasher.HashPassword(user, normalized.Password!);

        foreach (var role in roles)
        {
            user.UserRoles.Add(new UserRole
            {
                UserId = user.Id,
                RoleId = role.Id,
                Role = role
            });
        }

        foreach (var company in companies)
        {
            user.UserCompanies.Add(new UserCompany
            {
                UserId = user.Id,
                CompanyId = company.Id,
                Company = company
            });
        }

        await userRepository.AddAsync(user, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(user), "User created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllUsersAsync(CancellationToken cancellationToken = default)
    {
        var users = await userRepository.GetAllAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(users.Select(ToResponse).ToList(), "Users retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<JsonObject>.Fail("User not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(user), "User retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> UpdateUserAsync(Guid userId, UpdateUserRequest request, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<JsonObject>.Fail("User not found.", StatusCodes.Status404NotFound);
        }

        var normalizedResult = NormalizePayload(request);
        if (!normalizedResult.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalizedResult.Message, normalizedResult.StatusCode);
        }

        var normalized = normalizedResult.Data!;
        if (!string.Equals(user.Email, normalized.Email, StringComparison.OrdinalIgnoreCase))
        {
            var emailOwner = await userRepository.GetByEmailAsync(normalized.Email, cancellationToken);
            if (emailOwner is not null && emailOwner.Id != user.Id)
            {
                return ServiceResult<JsonObject>.Fail("A user with this email already exists.", StatusCodes.Status409Conflict);
            }
        }

        var roles = await userRepository.GetRolesByNamesAsync(normalized.RoleNames, cancellationToken);
        if (roles.Count != normalized.RoleNames.Count)
        {
            return ServiceResult<JsonObject>.Fail("One or more roles do not exist in the database.");
        }

        var companies = await userRepository.GetCompaniesByNamesAsync(normalized.CompanyNames, cancellationToken);
        if (companies.Count != normalized.CompanyNames.Count)
        {
            return ServiceResult<JsonObject>.Fail("One or more companies do not exist in the database.");
        }

        user.Email = normalized.Email;
        user.IsActive = normalized.IsActive;
        user.PayloadJson = normalized.PayloadJson;
        user.UpdatedAt = DateTime.Now;

        user.UserRoles.Clear();
        foreach (var role in roles)
        {
            user.UserRoles.Add(new UserRole
            {
                UserId = user.Id,
                RoleId = role.Id,
                Role = role
            });
        }

        user.UserCompanies.Clear();
        foreach (var company in companies)
        {
            user.UserCompanies.Add(new UserCompany
            {
                UserId = user.Id,
                CompanyId = company.Id,
                Company = company
            });
        }

        if (!string.IsNullOrWhiteSpace(normalized.Password))
        {
            user.PasswordHash = passwordHasher.HashPassword(user, normalized.Password);
        }

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(user), "User updated successfully.");
    }

    public async Task<ServiceResult<object>> SoftDeleteUserAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<object>.Fail("User not found.", StatusCodes.Status404NotFound);
        }

        user.IsActive = false;
        user.IsDeleted = true;
        user.DeletedAt = DateTime.Now;
        user.UpdatedAt = DateTime.Now;
        user.PayloadJson = UpdatePayloadStatus(user.PayloadJson, "Inactive");

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<object>.Ok(new { userId = user.Id, isActive = false }, "User deleted successfully.");
    }

    public async Task<ServiceResult<JsonObject>> AssignRoleAsync(Guid userId, string roleName, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(roleName))
        {
            return ServiceResult<JsonObject>.Fail("Role name is required.");
        }

        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<JsonObject>.Fail("User not found.", StatusCodes.Status404NotFound);
        }

        var role = await userRepository.GetRoleByNameAsync(roleName.Trim(), cancellationToken);
        if (role is null)
        {
            return ServiceResult<JsonObject>.Fail("Role not found.", StatusCodes.Status404NotFound);
        }

        if (user.UserRoles.Any(entry => string.Equals(entry.Role.Name, role.Name, StringComparison.OrdinalIgnoreCase)))
        {
            return ServiceResult<JsonObject>.Fail("Role is already assigned to this user.");
        }

        user.UserRoles.Add(new UserRole
        {
            UserId = user.Id,
            RoleId = role.Id,
            Role = role
        });
        user.PayloadJson = UpdatePayloadRoles(user.PayloadJson, user.UserRoles.Select(entry => entry.Role.Name));
        user.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(user), "Role assigned successfully.");
    }

    public async Task<ServiceResult<JsonObject>> RemoveRoleAsync(Guid userId, string roleName, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(roleName))
        {
            return ServiceResult<JsonObject>.Fail("Role name is required.");
        }

        var user = await userRepository.GetByIdAsync(userId, cancellationToken);
        if (user is null)
        {
            return ServiceResult<JsonObject>.Fail("User not found.", StatusCodes.Status404NotFound);
        }

        var userRole = user.UserRoles.FirstOrDefault(entry => string.Equals(entry.Role.Name, roleName.Trim(), StringComparison.OrdinalIgnoreCase));
        if (userRole is null)
        {
            return ServiceResult<JsonObject>.Fail("Role is not assigned to this user.", StatusCodes.Status404NotFound);
        }

        if (user.UserRoles.Count <= 1)
        {
            return ServiceResult<JsonObject>.Fail("At least one role must remain assigned to the user.");
        }

        user.UserRoles.Remove(userRole);
        user.PayloadJson = UpdatePayloadRoles(user.PayloadJson, user.UserRoles.Select(entry => entry.Role.Name));
        user.UpdatedAt = DateTime.Now;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(user), "Role removed successfully.");
    }

    private static ServiceResult<NormalizedUserPayload> NormalizePayload(CreateUserRequest request)
    {
        var payloadObject = new JsonObject
        {
            ["name"] = request.Name?.Trim(),
            ["email"] = request.Email?.Trim(),
            ["role"] = request.Role?.Trim(),
            ["companyAccess"] = BuildStringArray(request.CompanyAccess),
            ["status"] = request.Status?.Trim()
        };

        var errors = new List<string>();
        var email = request.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email))
        {
            errors.Add("email is required.");
        }

        var password = request.Password?.Trim();
        if (string.IsNullOrWhiteSpace(password))
        {
            errors.Add("password is required.");
        }

        var roleNames = ExtractRoleNames(request.Role);
        if (roleNames.Count == 0)
        {
            errors.Add("At least one role must be assigned.");
        }

        var companyNames = ExtractCompanyNames(request.CompanyAccess);
        if (companyNames.Count == 0)
        {
            errors.Add("At least one company must be assigned.");
        }

        if (errors.Count > 0)
        {
            return ServiceResult<NormalizedUserPayload>.Fail(string.Join(" ", errors.Distinct(StringComparer.OrdinalIgnoreCase)));
        }

        payloadObject.Remove("password");
        payloadObject["email"] = email;
        payloadObject["roles"] = BuildRolesArray(roleNames);
        payloadObject["companyAccess"] = BuildStringArray(companyNames);
        payloadObject["company"] = companyNames[0];

        if (roleNames.Count == 1)
        {
            payloadObject["role"] = roleNames[0];
        }

        var isActive = !string.Equals(request.Status?.Trim(), "Inactive", StringComparison.OrdinalIgnoreCase) &&
                       !string.Equals(request.Status?.Trim(), "Offline", StringComparison.OrdinalIgnoreCase);

        return ServiceResult<NormalizedUserPayload>.Ok(new NormalizedUserPayload
        {
            Email = email!,
            Password = string.IsNullOrWhiteSpace(password) ? null : password,
            IsActive = isActive,
            RoleNames = roleNames,
            CompanyNames = companyNames,
            PayloadJson = payloadObject.ToJsonString()
        });
    }

    private static ServiceResult<NormalizedUserPayload> NormalizePayload(UpdateUserRequest request)
    {
        var payloadObject = new JsonObject
        {
            ["name"] = request.Name?.Trim(),
            ["email"] = request.Email?.Trim(),
            ["role"] = request.Role?.Trim(),
            ["companyAccess"] = BuildStringArray(request.CompanyAccess),
            ["status"] = request.Status?.Trim()
        };

        var errors = new List<string>();
        var email = request.Email?.Trim();
        if (string.IsNullOrWhiteSpace(email))
        {
            errors.Add("email is required.");
        }

        var roleNames = ExtractRoleNames(request.Role);
        if (roleNames.Count == 0)
        {
            errors.Add("At least one role must be assigned.");
        }

        var companyNames = ExtractCompanyNames(request.CompanyAccess);
        if (companyNames.Count == 0)
        {
            errors.Add("At least one company must be assigned.");
        }

        if (errors.Count > 0)
        {
            return ServiceResult<NormalizedUserPayload>.Fail(string.Join(" ", errors.Distinct(StringComparer.OrdinalIgnoreCase)));
        }

        payloadObject["email"] = email;
        payloadObject["roles"] = BuildRolesArray(roleNames);
        payloadObject["companyAccess"] = BuildStringArray(companyNames);
        payloadObject["company"] = companyNames[0];

        if (roleNames.Count == 1)
        {
            payloadObject["role"] = roleNames[0];
        }

        var isActive = !string.Equals(request.Status?.Trim(), "Inactive", StringComparison.OrdinalIgnoreCase) &&
                       !string.Equals(request.Status?.Trim(), "Offline", StringComparison.OrdinalIgnoreCase);

        return ServiceResult<NormalizedUserPayload>.Ok(new NormalizedUserPayload
        {
            Email = email!,
            Password = string.IsNullOrWhiteSpace(request.Password) ? null : request.Password.Trim(),
            IsActive = isActive,
            RoleNames = roleNames,
            CompanyNames = companyNames,
            PayloadJson = payloadObject.ToJsonString()
        });
    }

    private static List<string> ExtractRoleNames(string? role)
        => string.IsNullOrWhiteSpace(role) ? [] : [role.Trim()];

    private static List<string> ExtractCompanyNames(IEnumerable<string> companyAccess)
        => companyAccess
            .Where(company => !string.IsNullOrWhiteSpace(company))
            .Select(company => company.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

    private static JsonObject ToResponse(AppUser user)
    {
        var payload = JsonNode.Parse(user.PayloadJson)?.AsObject() ?? [];
        var roles = user.UserRoles
            .Select(entry => entry.Role.Name)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(roleName => roleName)
            .ToList();
        var companies = user.UserCompanies
            .Select(entry => entry.Company.Name)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(companyName => companyName)
            .ToList();

        payload["id"] = user.Id.ToString();
        payload["email"] = user.Email;
        payload["isActive"] = user.IsActive;
        payload["roles"] = BuildRolesArray(roles);
        payload["companyAccess"] = BuildStringArray(companies);
        payload["company"] = companies.FirstOrDefault() ?? string.Empty;
        payload["createdAt"] = user.CreatedAt;
        payload["updatedAt"] = user.UpdatedAt;

        if (roles.Count == 1)
        {
            payload["role"] = roles[0];
        }

        return payload;
    }

    private static string UpdatePayloadStatus(string payloadJson, string status)
    {
        var payload = JsonNode.Parse(payloadJson)?.AsObject() ?? [];
        payload["status"] = status;
        return payload.ToJsonString();
    }

    private static string UpdatePayloadRoles(string payloadJson, IEnumerable<string> roleNames)
    {
        var roles = roleNames
            .Where(roleName => !string.IsNullOrWhiteSpace(roleName))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(roleName => roleName)
            .ToList();

        var payload = JsonNode.Parse(payloadJson)?.AsObject() ?? [];
        payload["roles"] = BuildRolesArray(roles);

        if (roles.Count == 1)
        {
            payload["role"] = roles[0];
        }

        return payload.ToJsonString();
    }

    private static JsonArray BuildStringArray(IEnumerable<string> values)
    {
        var result = new JsonArray();
        foreach (var value in values)
        {
            result.Add(value);
        }

        return result;
    }

    private static JsonArray BuildRolesArray(IEnumerable<string> roleNames)
    {
        return BuildStringArray(roleNames);
    }

    private sealed class NormalizedUserPayload
    {
        public string Email { get; init; } = string.Empty;

        public string? Password { get; init; }

        public bool IsActive { get; init; }

        public List<string> RoleNames { get; init; } = [];

        public List<string> CompanyNames { get; init; } = [];

        public string PayloadJson { get; init; } = "{}";
    }
}

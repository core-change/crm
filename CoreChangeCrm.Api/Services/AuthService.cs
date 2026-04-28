using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Auth;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace CoreChangeCrm.Api.Services;

public class AuthService(
    IUserRepository userRepository,
    IPasswordHasher<AppUser> passwordHasher,
    IOptions<JwtOptions> jwtOptions) : IAuthService
{
    public async Task<ServiceResult<LoginResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default)
    {
        var user = await userRepository.GetByEmailAsync(request.Email.Trim(), cancellationToken);
        if (user is null || user.IsDeleted || !user.IsActive)
        {
            return ServiceResult<LoginResponse>.Fail("Invalid credentials.", StatusCodes.Status401Unauthorized);
        }

        var passwordVerification = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (passwordVerification == PasswordVerificationResult.Failed)
        {
            return ServiceResult<LoginResponse>.Fail("Invalid credentials.", StatusCodes.Status401Unauthorized);
        }

        var roleNames = user.UserRoles
            .Select(userRole => userRole.Role.Name)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(roleName => roleName)
            .ToList();

        var options = jwtOptions.Value;
        var expiresAtUtc = DateTime.UtcNow.AddMinutes(options.ExpiryMinutes);
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(options.Key));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Email, user.Email)
        };

        claims.AddRange(roleNames.Select(roleName => new Claim(ClaimTypes.Role, roleName)));

        var token = new JwtSecurityToken(
            issuer: options.Issuer,
            audience: options.Audience,
            claims: claims,
            expires: expiresAtUtc,
            signingCredentials: credentials);

        return ServiceResult<LoginResponse>.Ok(
            new LoginResponse
            {
                Token = new JwtSecurityTokenHandler().WriteToken(token),
                ExpiresAtUtc = expiresAtUtc,
                User = BuildResponseUser(user, roleNames)
            },
            "Login successful.");
    }

    private static JsonObject BuildResponseUser(AppUser user, IReadOnlyCollection<string> roleNames)
    {
        var payload = JsonNode.Parse(user.PayloadJson)?.AsObject() ?? [];
        payload["id"] = user.Id.ToString();
        payload["email"] = user.Email;
        payload["isActive"] = user.IsActive;
        payload["roles"] = BuildRolesArray(roleNames);

        if (roleNames.Count == 1)
        {
            payload["role"] = roleNames.First();
        }

        return payload;
    }

    private static JsonArray BuildRolesArray(IEnumerable<string> roleNames)
    {
        var rolesArray = new JsonArray();
        foreach (var roleName in roleNames)
        {
            rolesArray.Add(roleName);
        }

        return rolesArray;
    }
}

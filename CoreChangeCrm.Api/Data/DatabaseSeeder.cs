using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace CoreChangeCrm.Api.Data;

public static class DatabaseSeeder
{
    private const string AdminEmail = "admin@corechange.se";
    private const string AdminName = "Admin";
    private const string AdminPassword = "admin";
    private const string AdminRoleName = "Admin";
    private const string CoreChangeCompanyName = "Core Change AB";

    public static async Task SeedAsync(IServiceProvider services, bool applyMigrations = true, bool seedDatabase = true)
    {
        if (!applyMigrations && !seedDatabase)
        {
            return;
        }

        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<AppUser>>();

        if (applyMigrations)
        {
            await dbContext.Database.MigrateAsync();
        }

        if (!seedDatabase)
        {
            return;
        }

        var adminRole = await dbContext.Roles.FirstAsync(role => role.Name == AdminRoleName);
        var coreChangeCompany = await dbContext.Companies.FirstAsync(company => company.Name == CoreChangeCompanyName && !company.IsDeleted);

        await UpsertUserAsync(
            dbContext,
            passwordHasher,
            adminRole,
            coreChangeCompany,
            AdminEmail,
            AdminName,
            AdminPassword);

        await RemoveUserAsync(dbContext, "crm@corechange.se");
    }

    private static async Task UpsertUserAsync(
        AppDbContext dbContext,
        IPasswordHasher<AppUser> passwordHasher,
        Role role,
        Company company,
        string email,
        string displayName,
        string password)
    {
        var existingUser = await dbContext.Users
            .Include(user => user.UserRoles)
            .Include(user => user.UserCompanies)
            .FirstOrDefaultAsync(user => user.Email == email);
        var payload = BuildUserPayload(displayName, email, role.Name, company.Name);

        if (existingUser is not null)
        {
            if (existingUser.UserRoles.All(userRole => userRole.RoleId != role.Id))
            {
                existingUser.UserRoles.Add(new UserRole
                {
                    UserId = existingUser.Id,
                    RoleId = role.Id
                });
            }

            if (existingUser.UserCompanies.All(userCompany => userCompany.CompanyId != company.Id))
            {
                existingUser.UserCompanies.Add(new UserCompany
                {
                    UserId = existingUser.Id,
                    CompanyId = company.Id
                });
            }

            existingUser.PasswordHash = passwordHasher.HashPassword(existingUser, password);
            existingUser.PayloadJson = payload.ToJsonString();
            existingUser.IsActive = true;
            existingUser.IsDeleted = false;
            existingUser.DeletedAt = null;
            existingUser.UpdatedAt = DateTime.Now;

            await dbContext.SaveChangesAsync();
            return;
        }

        var user = new AppUser
        {
            Id = Guid.NewGuid(),
            Email = email,
            IsActive = true,
            PayloadJson = payload.ToJsonString(),
            CreatedAt = DateTime.Now,
            UpdatedAt = DateTime.Now
        };

        user.PasswordHash = passwordHasher.HashPassword(user, password);
        user.UserRoles.Add(new UserRole
        {
            UserId = user.Id,
            RoleId = role.Id,
            Role = role
        });
        user.UserCompanies.Add(new UserCompany
        {
            UserId = user.Id,
            CompanyId = company.Id,
            Company = company
        });

        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync();
    }

    private static async Task RemoveUserAsync(AppDbContext dbContext, string email)
    {
        var existingUser = await dbContext.Users
            .Include(user => user.UserRoles)
            .Include(user => user.UserCompanies)
            .FirstOrDefaultAsync(user => user.Email == email);

        if (existingUser is null)
        {
            return;
        }

        if (existingUser.UserRoles.Count > 0)
        {
            dbContext.UserRoles.RemoveRange(existingUser.UserRoles);
        }

        if (existingUser.UserCompanies.Count > 0)
        {
            dbContext.UserCompanies.RemoveRange(existingUser.UserCompanies);
        }

        dbContext.Users.Remove(existingUser);
        await dbContext.SaveChangesAsync();
    }

    private static JsonObject BuildUserPayload(string displayName, string email, string roleName, string companyName)
        => new()
        {
            ["name"] = displayName,
            ["email"] = email,
            ["role"] = roleName,
            ["roles"] = new JsonArray(roleName),
            ["companyAccess"] = new JsonArray(companyName),
            ["company"] = companyName,
            ["status"] = "Active"
        };
}

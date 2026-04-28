using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Companies;
using CoreChangeCrm.Api.Models;
using CoreChangeCrm.Api.Repositories;

namespace CoreChangeCrm.Api.Services;

public class CompanyService(IUserRepository userRepository) : ICompanyService
{
    public async Task<ServiceResult<IEnumerable<JsonObject>>> GetAllCompaniesAsync(CancellationToken cancellationToken = default)
    {
        var companies = await userRepository.GetAllCompaniesAsync(cancellationToken);
        return ServiceResult<IEnumerable<JsonObject>>.Ok(companies.Select(ToResponse).ToList(), "Companies retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> GetCompanyByIdAsync(Guid companyId, CancellationToken cancellationToken = default)
    {
        var company = await userRepository.GetCompanyByIdAsync(companyId, cancellationToken);
        if (company is null)
        {
            return ServiceResult<JsonObject>.Fail("Company not found.", StatusCodes.Status404NotFound);
        }

        return ServiceResult<JsonObject>.Ok(ToResponse(company), "Company retrieved successfully.");
    }

    public async Task<ServiceResult<JsonObject>> CreateCompanyAsync(CreateCompanyRequest request, CancellationToken cancellationToken = default)
    {
        var normalized = Normalize(request.Name, request.Description, request.Accent);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        var existingCompany = await userRepository.GetCompanyByNameAsync(normalized.Data!.Name, cancellationToken);
        if (existingCompany is not null)
        {
            return ServiceResult<JsonObject>.Fail("A company with this name already exists.", StatusCodes.Status409Conflict);
        }

        var company = new Company
        {
            Id = Guid.NewGuid(),
            Name = normalized.Data.Name,
            Description = normalized.Data.Description,
            Accent = normalized.Data.Accent
        };

        await userRepository.AddCompanyAsync(company, cancellationToken);
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(company), "Company created successfully.", StatusCodes.Status201Created);
    }

    public async Task<ServiceResult<JsonObject>> UpdateCompanyAsync(Guid companyId, UpdateCompanyRequest request, CancellationToken cancellationToken = default)
    {
        var company = await userRepository.GetCompanyByIdAsync(companyId, cancellationToken);
        if (company is null)
        {
            return ServiceResult<JsonObject>.Fail("Company not found.", StatusCodes.Status404NotFound);
        }

        var normalized = Normalize(request.Name, request.Description, request.Accent);
        if (!normalized.Success)
        {
            return ServiceResult<JsonObject>.Fail(normalized.Message, normalized.StatusCode);
        }

        if (!string.Equals(company.Name, normalized.Data!.Name, StringComparison.OrdinalIgnoreCase))
        {
            var existingCompany = await userRepository.GetCompanyByNameAsync(normalized.Data.Name, cancellationToken);
            if (existingCompany is not null && existingCompany.Id != company.Id)
            {
                return ServiceResult<JsonObject>.Fail("A company with this name already exists.", StatusCodes.Status409Conflict);
            }
        }

        company.Name = normalized.Data.Name;
        company.Description = normalized.Data.Description;
        company.Accent = normalized.Data.Accent;

        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(ToResponse(company), "Company updated successfully.");
    }

    public async Task<ServiceResult<JsonObject>> DeleteCompanyAsync(Guid companyId, CancellationToken cancellationToken = default)
    {
        var company = await userRepository.GetCompanyByIdAsync(companyId, cancellationToken);
        if (company is null)
        {
            return ServiceResult<JsonObject>.Fail("Company not found.", StatusCodes.Status404NotFound);
        }

        var response = ToResponse(company);

        company.IsDeleted = true;
        company.DeletedAt = DateTime.Now;
        await userRepository.SaveChangesAsync(cancellationToken);

        return ServiceResult<JsonObject>.Ok(response, "Company deleted successfully.");
    }

    private static ServiceResult<NormalizedCompany> Normalize(string? name, string? description, string? accent)
    {
        var trimmedName = name?.Trim();
        if (string.IsNullOrWhiteSpace(trimmedName))
        {
            return ServiceResult<NormalizedCompany>.Fail("name is required.");
        }

        if (trimmedName.Length > 150)
        {
            return ServiceResult<NormalizedCompany>.Fail("name must not exceed 150 characters.");
        }

        var trimmedDescription = description?.Trim() ?? string.Empty;
        if (trimmedDescription.Length > 500)
        {
            return ServiceResult<NormalizedCompany>.Fail("description must not exceed 500 characters.");
        }

        var trimmedAccent = string.IsNullOrWhiteSpace(accent) ? "bg-slate-900" : accent.Trim();
        if (trimmedAccent.Length > 100)
        {
            return ServiceResult<NormalizedCompany>.Fail("accent must not exceed 100 characters.");
        }

        return ServiceResult<NormalizedCompany>.Ok(new NormalizedCompany
        {
            Name = trimmedName,
            Description = trimmedDescription,
            Accent = trimmedAccent
        });
    }

    private static JsonObject ToResponse(Company company)
        => new()
        {
            ["id"] = company.Id.ToString(),
            ["name"] = company.Name,
            ["description"] = company.Description,
            ["accent"] = company.Accent
        };

    private sealed class NormalizedCompany
    {
        public string Name { get; init; } = string.Empty;

        public string Description { get; init; } = string.Empty;

        public string Accent { get; init; } = "bg-slate-900";
    }
}

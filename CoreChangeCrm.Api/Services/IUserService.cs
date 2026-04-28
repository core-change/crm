using System.Text.Json.Nodes;
using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Users;

namespace CoreChangeCrm.Api.Services;

public interface IUserService
{
    Task<ServiceResult<JsonObject>> CreateUserAsync(CreateUserRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<IEnumerable<JsonObject>>> GetAllUsersAsync(CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> UpdateUserAsync(Guid userId, UpdateUserRequest request, CancellationToken cancellationToken = default);

    Task<ServiceResult<object>> SoftDeleteUserAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> AssignRoleAsync(Guid userId, string roleName, CancellationToken cancellationToken = default);

    Task<ServiceResult<JsonObject>> RemoveRoleAsync(Guid userId, string roleName, CancellationToken cancellationToken = default);
}

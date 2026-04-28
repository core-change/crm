using CoreChangeCrm.Api.Common;
using CoreChangeCrm.Api.Contracts.Auth;

namespace CoreChangeCrm.Api.Services;

public interface IAuthService
{
    Task<ServiceResult<LoginResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
}

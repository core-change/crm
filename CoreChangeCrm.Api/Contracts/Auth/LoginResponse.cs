using System.Text.Json.Nodes;

namespace CoreChangeCrm.Api.Contracts.Auth;

public class LoginResponse
{
    public string Token { get; init; } = string.Empty;

    public DateTime ExpiresAtUtc { get; init; }

    public JsonObject User { get; init; } = [];
}

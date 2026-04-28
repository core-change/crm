namespace CoreChangeCrm.Api.Common;

public class ServiceResult<T>
{
    private ServiceResult(bool success, T? data, string message, int statusCode)
    {
        Success = success;
        Data = data;
        Message = message;
        StatusCode = statusCode;
    }

    public bool Success { get; }

    public T? Data { get; }

    public string Message { get; }

    public int StatusCode { get; }

    public static ServiceResult<T> Ok(
        T? data,
        string message = "Request completed successfully.",
        int statusCode = StatusCodes.Status200OK)
        => new(true, data, message, statusCode);

    public static ServiceResult<T> Fail(
        string message,
        int statusCode = StatusCodes.Status400BadRequest)
        => new(false, default, message, statusCode);
}

namespace CoreChangeCrm.Api.Common;

public class StartupOptions
{
    public const string SectionName = "Startup";

    public bool ApplyMigrations { get; set; }

    public bool SeedDatabase { get; set; }
}

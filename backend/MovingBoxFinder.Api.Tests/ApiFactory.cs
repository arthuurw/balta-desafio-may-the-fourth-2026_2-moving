using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MovingBoxFinder.Api.Agents;
using MovingBoxFinder.Api.Data;
using NSubstitute;

namespace MovingBoxFinder.Api.Tests;

public class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public ILocatorAgent AgentMock { get; } = Substitute.For<ILocatorAgent>();

    private readonly string _dbPath = Path.Combine(Path.GetTempPath(), $"test_{Guid.NewGuid():N}.db");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            var agentDescriptor = services.SingleOrDefault(d => d.ServiceType == typeof(ILocatorAgent));
            if (agentDescriptor is not null) services.Remove(agentDescriptor);
            services.AddSingleton(AgentMock);

            var dbDescriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<MovingBoxContext>));
            if (dbDescriptor is not null) services.Remove(dbDescriptor);
            services.AddDbContext<MovingBoxContext>(options =>
                options.UseSqlite($"Data Source={_dbPath}"));
        });
    }

    public async Task InitializeAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<MovingBoxContext>();
        await db.Database.EnsureCreatedAsync();
    }

    public new async Task DisposeAsync()
    {
        await base.DisposeAsync();
        try { if (File.Exists(_dbPath)) File.Delete(_dbPath); } catch (IOException) { }
    }
}

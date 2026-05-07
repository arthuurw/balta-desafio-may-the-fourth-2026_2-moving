using FluentValidation;
using Microsoft.EntityFrameworkCore;
using MovingBoxFinder.Api.Agents;
using MovingBoxFinder.Api.Data;
using MovingBoxFinder.Api.Features.Boxes;
using MovingBoxFinder.Api.Features.Search;
using MovingBoxFinder.Api.Infrastructure.Llm;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:3000", "http://localhost:3001")
              .AllowAnyHeader()
              .AllowAnyMethod()));

builder.Services.AddDbContext<MovingBoxContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=moving.db"));

builder.Services.AddValidatorsFromAssemblyContaining<Program>(includeInternalTypes: true);

builder.Services.AddSingleton<ILocatorAgent>(sp =>
{
    var config = sp.GetRequiredService<IConfiguration>();
    var logger = sp.GetRequiredService<ILogger<LocatorAgent>>();
    var loggerFactory = sp.GetRequiredService<ILoggerFactory>();
    var agentClient = GroqClientFactory.Create(config, loggerFactory);
    return new LocatorAgent(agentClient, logger);
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<MovingBoxContext>();
    db.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();

app.MapPost("/api/boxes", RegisterBoxEndpoint.Handle).WithTags("Boxes");
app.MapGet("/api/boxes", ListBoxesEndpoint.Handle).WithTags("Boxes");
app.MapPost("/api/search", SearchItemEndpoint.Handle).WithTags("Search");

app.Run();

public partial class Program;

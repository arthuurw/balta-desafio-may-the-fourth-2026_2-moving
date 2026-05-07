using MovingBoxFinder.Api.Agents;
using NSubstitute;
using System.Net;
using System.Net.Http.Json;

namespace MovingBoxFinder.Api.Tests.Boxes;

public class RegisterBoxTests(ApiFactory factory) : IClassFixture<ApiFactory>, IAsyncLifetime
{
    private readonly HttpClient _client = factory.CreateClient();

    public Task InitializeAsync() { factory.AgentMock.ClearReceivedCalls(); return Task.CompletedTask; }
    public Task DisposeAsync() => Task.CompletedTask;

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-99)]
    public async Task Post_InvalidBoxNumber_Returns400(int boxNumber)
    {
        var response = await _client.PostAsJsonAsync("/api/boxes", new { boxNumber, description = "qualquer coisa" });
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Post_EmptyDescription_Returns400(string description)
    {
        var response = await _client.PostAsJsonAsync("/api/boxes", new { boxNumber = 1, description });
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Post_ValidRequest_Returns200WithExtractedItems()
    {
        var items = new List<string> { "cabo HDMI", "carregador de notebook" };
        factory.AgentMock
            .RegisterAsync(3, "cabo HDMI, carregador de notebook", Arg.Any<CancellationToken>())
            .Returns(new AgentRegisterResult(3, items));

        var response = await _client.PostAsJsonAsync("/api/boxes", new { boxNumber = 3, description = "cabo HDMI, carregador de notebook" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<RegisterBoxResponse>();
        Assert.NotNull(body);
        Assert.Equal(3, body.BoxNumber);
        Assert.Equal(items, body.ItemsExtracted);
        Assert.Contains("3", body.Message);
    }

    [Fact]
    public async Task Post_SameBoxNumber_Overwrites()
    {
        var firstItems = new List<string> { "livros" };
        var secondItems = new List<string> { "roupas", "sapatos" };

        factory.AgentMock
            .RegisterAsync(5, Arg.Any<string>(), Arg.Any<CancellationToken>())
            .Returns(
                new AgentRegisterResult(5, firstItems),
                new AgentRegisterResult(5, secondItems)
            );

        await _client.PostAsJsonAsync("/api/boxes", new { boxNumber = 5, description = "livros" });
        var response = await _client.PostAsJsonAsync("/api/boxes", new { boxNumber = 5, description = "roupas, sapatos" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<RegisterBoxResponse>();
        Assert.Equal(secondItems, body!.ItemsExtracted);
    }

    [Fact]
    public async Task Post_AgentFails_Returns502()
    {
        factory.AgentMock
            .RegisterAsync(Arg.Any<int>(), Arg.Any<string>(), Arg.Any<CancellationToken>())
            .Returns<AgentRegisterResult>(_ => throw new AgentException("LLM indisponível."));

        var response = await _client.PostAsJsonAsync("/api/boxes", new { boxNumber = 1, description = "qualquer coisa" });

        Assert.Equal(HttpStatusCode.BadGateway, response.StatusCode);
    }

    private record RegisterBoxResponse(int BoxNumber, List<string> ItemsExtracted, string Message);
}

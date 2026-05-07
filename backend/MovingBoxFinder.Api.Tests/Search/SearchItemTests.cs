using MovingBoxFinder.Api.Agents;
using MovingBoxFinder.Api.Data.Entities;
using NSubstitute;
using System.Net;
using System.Net.Http.Json;

namespace MovingBoxFinder.Api.Tests.Search;

public class SearchItemTests(ApiFactory factory) : IClassFixture<ApiFactory>, IAsyncLifetime
{
    private readonly HttpClient _client = factory.CreateClient();

    public Task InitializeAsync() { factory.AgentMock.ClearReceivedCalls(); return Task.CompletedTask; }
    public Task DisposeAsync() => Task.CompletedTask;

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public async Task Post_EmptyQuery_Returns400(string query)
    {
        var response = await _client.PostAsJsonAsync("/api/search", new { query });
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Post_NoCaixasRegistradas_ReturnsFoundFalse()
    {
        factory.AgentMock
            .SearchAsync("carregador", Arg.Any<IReadOnlyList<Box>>(), Arg.Any<CancellationToken>())
            .Returns(new AgentSearchResult("carregador", false, []));

        var response = await _client.PostAsJsonAsync("/api/search", new { query = "carregador" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<SearchResponse>();
        Assert.NotNull(body);
        Assert.False(body.Found);
        Assert.Empty(body.Matches);
    }

    [Fact]
    public async Task Post_ItemEncontrado_ReturnsFoundTrueComMatches()
    {
        var matches = new List<AgentSearchMatch>
        {
            new(3, "carregador de notebook", "alta", "Caixa 3 contém: carregador de notebook, cabo HDMI")
        };
        factory.AgentMock
            .SearchAsync("fonte do notebook", Arg.Any<IReadOnlyList<Box>>(), Arg.Any<CancellationToken>())
            .Returns(new AgentSearchResult("fonte do notebook", true, matches));

        var response = await _client.PostAsJsonAsync("/api/search", new { query = "fonte do notebook" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<SearchResponse>();
        Assert.NotNull(body);
        Assert.True(body.Found);
        Assert.Single(body.Matches);
        Assert.Equal(3, body.Matches[0].BoxNumber);
        Assert.Equal("alta", body.Matches[0].Confidence);
    }

    [Fact]
    public async Task Post_MultiplosMatches_RetornaTodos()
    {
        var matches = new List<AgentSearchMatch>
        {
            new(2, "carregador de celular", "média", "Caixa 2 contém: carregador de celular"),
            new(3, "carregador de notebook", "média", "Caixa 3 contém: carregador de notebook")
        };
        factory.AgentMock
            .SearchAsync("carregador", Arg.Any<IReadOnlyList<Box>>(), Arg.Any<CancellationToken>())
            .Returns(new AgentSearchResult("carregador", true, matches));

        var response = await _client.PostAsJsonAsync("/api/search", new { query = "carregador" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<SearchResponse>();
        Assert.Equal(2, body!.Matches.Count);
    }

    [Fact]
    public async Task Post_AgentFails_Returns502()
    {
        factory.AgentMock
            .SearchAsync(Arg.Any<string>(), Arg.Any<IReadOnlyList<Box>>(), Arg.Any<CancellationToken>())
            .Returns<AgentSearchResult>(_ => throw new AgentException("LLM indisponível."));

        var response = await _client.PostAsJsonAsync("/api/search", new { query = "qualquer item" });

        Assert.Equal(HttpStatusCode.BadGateway, response.StatusCode);
    }

    private record SearchResponse(bool Found, List<SearchMatch> Matches);
    private record SearchMatch(int BoxNumber, string MatchedItem, string Confidence, string Context);
}

using MovingBoxFinder.Api.Data.Entities;

namespace MovingBoxFinder.Api.Agents;

public interface ILocatorAgent
{
    Task<AgentRegisterResult> RegisterAsync(int boxNumber, string description, CancellationToken ct = default);
    Task<AgentSearchResult> SearchAsync(string query, IReadOnlyList<Box> boxes, CancellationToken ct = default);
}

public record AgentRegisterResult(int BoxNumber, List<string> Items);

public record AgentSearchResult(string Query, bool Found, List<AgentSearchMatch> Matches);

public record AgentSearchMatch(int BoxNumber, string MatchedItem, string Confidence, string Context);

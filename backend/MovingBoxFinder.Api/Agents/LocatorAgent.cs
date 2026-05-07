using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;
using MovingBoxFinder.Api.Data.Entities;
using System.ClientModel;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace MovingBoxFinder.Api.Agents;

public sealed class LocatorAgent(ChatClientAgent agent, ILogger<LocatorAgent> logger) : ILocatorAgent
{
    private static readonly JsonSerializerOptions _json = new()
    {
        PropertyNameCaseInsensitive = true,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    private static readonly ChatClientAgentRunOptions _runOptions = new()
    {
        ChatOptions = new ChatOptions { ResponseFormat = ChatResponseFormat.Json }
    };

    public async Task<AgentRegisterResult> RegisterAsync(int boxNumber, string description, CancellationToken ct = default)
    {
        var prompt = BuildRegisterPrompt(boxNumber, description);
        var raw = await RunWithRetryAsync(prompt, ct);

        try
        {
            var dto = JsonSerializer.Deserialize<AgentRegisterDto>(raw, _json)
                ?? throw new AgentException("Resposta nula do agente.");

            if (dto.Action == "unknown")
                throw new AgentException("Descrição não reconhecida como conteúdo de caixa. Descreva os objetos diretamente (ex: 'livros, roupas, eletrônicos').");

            if (dto.Action != "register")
                throw new AgentException($"Resposta inesperada do agente. Tente novamente.");

            return new AgentRegisterResult(dto.BoxNumber ?? boxNumber, dto.Items ?? []);
        }
        catch (JsonException ex)
        {
            throw new AgentException("JSON inválido na resposta do agente.", ex);
        }
    }

    public async Task<AgentSearchResult> SearchAsync(string query, IReadOnlyList<Box> boxes, CancellationToken ct = default)
    {
        var prompt = BuildSearchPrompt(query, boxes);
        var raw = await RunWithRetryAsync(prompt, ct);

        try
        {
            var dto = JsonSerializer.Deserialize<AgentSearchDto>(raw, _json)
                ?? throw new AgentException("Resposta nula do agente.");

            if (dto.Action == "unknown")
                throw new AgentException("Busca não reconhecida. Use o prefixo / seguido do que procura (ex: '/carregador do notebook').");

            if (dto.Action != "search")
                throw new AgentException("Resposta inesperada do agente. Tente novamente.");

            var matches = (dto.Matches ?? []).Select(m => new AgentSearchMatch(
                m.BoxNumber,
                m.MatchedItem ?? string.Empty,
                m.Confidence ?? "baixa",
                m.Context ?? string.Empty
            )).ToList();

            return new AgentSearchResult(dto.Query ?? query, dto.Found, matches);
        }
        catch (JsonException ex)
        {
            throw new AgentException("JSON inválido na resposta do agente.", ex);
        }
    }

    private async Task<string> RunWithRetryAsync(string prompt, CancellationToken ct)
    {
        try
        {
            var response = await agent.RunAsync(prompt, options: _runOptions, cancellationToken: ct);
            var text = response.Text?.Trim() ?? string.Empty;

            if (IsValidJson(text))
                return text;

            logger.LogWarning("Resposta inválida do agente. Tentando retry.");
            var retryPrompt = $"{prompt}\n\n[AVISO: sua resposta anterior não era JSON válido. Retorne apenas JSON puro.]\nResposta anterior: {text}";
            var retry = await agent.RunAsync(retryPrompt, options: _runOptions, cancellationToken: ct);
            return retry.Text?.Trim() ?? string.Empty;
        }
        catch (Exception ex) when (ex is not AgentException)
        {
            if (ex is ClientResultException { Status: 429 })
            {
                logger.LogWarning("Rate limit atingido no Groq (429). Aguarde antes de tentar novamente.");
                throw new AgentException("Limite de requisições atingido. Aguarde alguns segundos e tente novamente.", ex);
            }

            logger.LogError(ex, "Falha na comunicação com o agente LLM.");
            throw new AgentException("Falha na comunicação com o LLM.", ex);
        }
    }

    private static string BuildRegisterPrompt(int boxNumber, string description) =>
        $"""
        [Contexto atual das caixas registradas]
        (nenhuma — operação de registro)

        [Entrada do usuário]
        Caixa {boxNumber}: {description}
        """;

    private static string BuildSearchPrompt(string query, IReadOnlyList<Box> boxes)
    {
        var sb = new StringBuilder();
        sb.AppendLine("[Contexto atual das caixas registradas]");

        if (boxes.Count == 0)
            sb.AppendLine("(nenhuma caixa registrada)");
        else
            foreach (var box in boxes)
            {
                var items = JsonSerializer.Deserialize<List<string>>(box.ItemsJson) ?? [];
                sb.AppendLine($"Caixa {box.BoxNumber}: {string.Join(", ", items)}");
            }

        sb.AppendLine();
        sb.AppendLine("[Entrada do usuário]");
        sb.Append($"/{query}");

        return sb.ToString();
    }

    private static bool IsValidJson(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return false;
        try { JsonDocument.Parse(text); return true; }
        catch { return false; }
    }

    private sealed record AgentRegisterDto(
        [property: JsonPropertyName("action")] string? Action,
        [property: JsonPropertyName("boxNumber")] int? BoxNumber,
        [property: JsonPropertyName("items")] List<string>? Items
    );

    private sealed record AgentSearchDto(
        [property: JsonPropertyName("action")] string? Action,
        [property: JsonPropertyName("query")] string? Query,
        [property: JsonPropertyName("found")] bool Found,
        [property: JsonPropertyName("matches")] List<AgentSearchMatchDto>? Matches
    );

    private sealed record AgentSearchMatchDto(
        [property: JsonPropertyName("boxNumber")] int BoxNumber,
        [property: JsonPropertyName("matchedItem")] string? MatchedItem,
        [property: JsonPropertyName("confidence")] string? Confidence,
        [property: JsonPropertyName("context")] string? Context
    );
}

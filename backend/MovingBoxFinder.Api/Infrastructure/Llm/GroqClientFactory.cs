using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;
using OpenAI;
using System.ClientModel;

namespace MovingBoxFinder.Api.Infrastructure.Llm;

public static class GroqClientFactory
{
    public static ChatClientAgent Create(IConfiguration config, ILoggerFactory loggerFactory)
    {
        var client = new OpenAIClient(
            new ApiKeyCredential(config["Llm:ApiKey"]!),
            new OpenAIClientOptions { Endpoint = new Uri(config["Llm:BaseUrl"]!) }
        );

        var instructions = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "agents", "agente-localizador.md"));

        return client.GetChatClient(config["Llm:Model"]!)
                     .AsIChatClient()
                     .AsBuilder()
                     .UseLogging(loggerFactory)
                     .Build()
                     .AsAIAgent(instructions: instructions, name: "LocatorAgent");
    }
}

namespace MovingBoxFinder.Api.Agents;

internal sealed class AgentException(string message, Exception? inner = null)
    : Exception(message, inner);

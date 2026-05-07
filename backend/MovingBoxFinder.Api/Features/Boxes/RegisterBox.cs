using FluentValidation;
using Microsoft.EntityFrameworkCore;
using MovingBoxFinder.Api.Agents;
using MovingBoxFinder.Api.Data;
using MovingBoxFinder.Api.Data.Entities;
using System.Text.Json;

namespace MovingBoxFinder.Api.Features.Boxes;

public record RegisterBoxRequest(int BoxNumber, string Description);

public record RegisterBoxResponse(int BoxNumber, List<string> ItemsExtracted, string Message);

public class RegisterBoxValidator : AbstractValidator<RegisterBoxRequest>
{
    public RegisterBoxValidator()
    {
        RuleFor(x => x.BoxNumber).GreaterThan(0).WithMessage("Número da caixa deve ser maior que zero.");
        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Descrição não pode ser vazia.")
            .MaximumLength(2000).WithMessage("Descrição não pode ultrapassar 2000 caracteres.");
    }
}

public static class RegisterBoxEndpoint
{
    public static async Task<IResult> Handle(
        RegisterBoxRequest request,
        IValidator<RegisterBoxRequest> validator,
        ILocatorAgent agent,
        MovingBoxContext db,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid)
            return Results.ValidationProblem(validation.ToDictionary());

        AgentRegisterResult result;
        try
        {
            result = await agent.RegisterAsync(request.BoxNumber, request.Description, ct);
        }
        catch (AgentException ex)
        {
            return Results.Problem(ex.Message, statusCode: 502);
        }

        var items = result.Items
            .Where(i => !string.IsNullOrWhiteSpace(i))
            .Select(i => i.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        if (items.Count == 0)
            return Results.Problem(
                "Nenhum item identificável na descrição. Descreva os objetos da caixa (ex: 'livros, roupas, eletrônicos').",
                statusCode: 422);

        var existing = await db.Boxes.FindAsync([request.BoxNumber], ct);
        if (existing is null)
        {
            db.Boxes.Add(new Box
            {
                BoxNumber = request.BoxNumber,
                ItemsJson = JsonSerializer.Serialize(items),
                UpdatedAt = DateTime.UtcNow
            });
        }
        else
        {
            existing.ItemsJson = JsonSerializer.Serialize(items);
            existing.UpdatedAt = DateTime.UtcNow;
        }

        await db.SaveChangesAsync(ct);

        return Results.Ok(new RegisterBoxResponse(
            request.BoxNumber,
            items,
            $"Caixa {request.BoxNumber} registrada com {items.Count} {(items.Count == 1 ? "item" : "itens")}."
        ));
    }
}

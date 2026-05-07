using FluentValidation;
using Microsoft.EntityFrameworkCore;
using MovingBoxFinder.Api.Agents;
using MovingBoxFinder.Api.Data;

namespace MovingBoxFinder.Api.Features.Search;

public record SearchItemRequest(string Query);

public record SearchItemResponse(bool Found, List<SearchMatch> Matches);

public record SearchMatch(int BoxNumber, string MatchedItem, string Confidence, string Context);

public class SearchItemValidator : AbstractValidator<SearchItemRequest>
{
    public SearchItemValidator()
    {
        RuleFor(x => x.Query)
            .NotEmpty().WithMessage("A query de busca não pode ser vazia.")
            .MinimumLength(2).WithMessage("A busca precisa ter ao menos 2 caracteres.")
            .MaximumLength(500).WithMessage("A busca não pode ultrapassar 500 caracteres.");
    }
}

public static class SearchItemEndpoint
{
    public static async Task<IResult> Handle(
        SearchItemRequest request,
        IValidator<SearchItemRequest> validator,
        ILocatorAgent agent,
        MovingBoxContext db,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid)
            return Results.ValidationProblem(validation.ToDictionary());

        var boxes = await db.Boxes
            .OrderByDescending(b => b.UpdatedAt)
            .Take(10)
            .ToListAsync(ct);

        AgentSearchResult result;
        try
        {
            result = await agent.SearchAsync(request.Query, boxes, ct);
        }
        catch (AgentException ex)
        {
            return Results.Problem(ex.Message, statusCode: 502);
        }

        var matches = result.Matches.Select(m => new SearchMatch(
            m.BoxNumber, m.MatchedItem, m.Confidence, m.Context
        )).ToList();

        return Results.Ok(new SearchItemResponse(result.Found, matches));
    }
}

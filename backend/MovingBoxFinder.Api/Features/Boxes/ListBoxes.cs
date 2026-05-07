using Microsoft.EntityFrameworkCore;
using MovingBoxFinder.Api.Data;
using System.Text.Json;

namespace MovingBoxFinder.Api.Features.Boxes;

public record BoxSummary(int BoxNumber, int ItemCount, string Preview);

public record ListBoxesResponse(List<BoxSummary> Boxes);

public static class ListBoxesEndpoint
{
    public static async Task<IResult> Handle(MovingBoxContext db, CancellationToken ct)
    {
        var boxes = await db.Boxes
            .OrderBy(b => b.BoxNumber)
            .ToListAsync(ct);

        var summaries = boxes.Select(b =>
        {
            var items = JsonSerializer.Deserialize<List<string>>(b.ItemsJson) ?? [];
            var preview = items.Count > 0
                ? string.Join(", ", items.Take(3)) + (items.Count > 3 ? "..." : "")
                : "(vazia)";
            return new BoxSummary(b.BoxNumber, items.Count, preview);
        }).ToList();

        return Results.Ok(new ListBoxesResponse(summaries));
    }
}

namespace MovingBoxFinder.Api.Data.Entities;

public class Box
{
    public int BoxNumber { get; set; }
    public string ItemsJson { get; set; } = "[]";
    public DateTime UpdatedAt { get; set; }
}

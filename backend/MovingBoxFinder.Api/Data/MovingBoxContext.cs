using Microsoft.EntityFrameworkCore;
using MovingBoxFinder.Api.Data.Entities;

namespace MovingBoxFinder.Api.Data;

public class MovingBoxContext(DbContextOptions<MovingBoxContext> options) : DbContext(options)
{
    public DbSet<Box> Boxes => Set<Box>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Box>(e =>
        {
            e.HasKey(b => b.BoxNumber);
            e.Property(b => b.ItemsJson).IsRequired();
            e.Property(b => b.UpdatedAt).IsRequired();
        });
    }
}

using Microsoft.EntityFrameworkCore;

namespace UMG.Universidad.API.Models
{
    public class UniversidadContext : DbContext
    {
        public UniversidadContext(DbContextOptions<UniversidadContext> options) : base(options)
        {
        }

        public DbSet<Estudiante> Estudiantes { get; set; }
        public DbSet<Cuota> Cuotas { get; set; }
    }
}
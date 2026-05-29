using System.ComponentModel.DataAnnotations;

namespace UMG.Universidad.API.Models
{
    public class Estudiante
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Carnet { get; set; } // Ej: 0901-23-1111

        [Required]
        public string NombreCompleto { get; set; }

        public string Carrera { get; set; }

        public string? Password { get; set; } // 💡 NUEVO CAMPO
    }
}
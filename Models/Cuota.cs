using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema; // 💡 NUEVA LIBRERÍA
namespace UMG.Universidad.API.Models
{
    public class Cuota
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Concepto { get; set; } // Ej: "Mensualidad Mayo", "Inscripción"

        [Required]
        [Column(TypeName = "decimal(18,2)")] // 💡 SOLUCIÓN A LA ADVERTENCIA
        public decimal Monto { get; set; }

        public string Estado { get; set; } = "Pendiente"; // "Pendiente" o "Pagado"

        [Required]
        public string CarnetEstudiante { get; set; } // La llave que nos conecta con el alumno
    }
}
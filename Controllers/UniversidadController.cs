using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;
using UMG.Universidad.API.Models;

namespace UMG.Universidad.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UniversidadController : ControllerBase
    {
        private readonly UniversidadContext _contexto;

        public UniversidadController(UniversidadContext contexto) { _contexto = contexto; }

        // 💡 1. LOGIN DE ALUMNO (NUEVO)
        [HttpPost("login-alumno")]
        public IActionResult LoginAlumno([FromBody] LoginDTO credenciales)
        {
            var alumno = _contexto.Estudiantes.FirstOrDefault(e => e.Carnet == credenciales.Carnet && e.Password == credenciales.Password);
            if (alumno == null) return Unauthorized(new { error = "Carnet o contraseña incorrectos." });
            return Ok(new { mensaje = "Bienvenido", carnet = alumno.Carnet, nombre = alumno.NombreCompleto });
        }

        [HttpGet("deuda/{carnet}")]
        public IActionResult ConsultarDeuda(string carnet)
        {
            var estudiante = _contexto.Estudiantes.FirstOrDefault(e => e.Carnet == carnet);
            if (estudiante == null) return NotFound(new { error = "El carnet no existe." });
            var cuotas = _contexto.Cuotas.Where(c => c.CarnetEstudiante == carnet && c.Estado == "Pendiente").ToList();
            return Ok(new { estudiante = estudiante.NombreCompleto, carrera = estudiante.Carrera, totalAPagar = cuotas.Sum(c => c.Monto) });
        }

        [HttpPost("registrar-alumno")]
        public IActionResult RegistrarAlumno([FromBody] Estudiante nuevo)
        {
            if (_contexto.Estudiantes.Any(e => e.Carnet == nuevo.Carnet)) return BadRequest(new { error = "Ese carnet ya existe." });

            // 💡 Generar contraseña aleatoria
            nuevo.Password = "UMG" + new Random().Next(1000, 9999).ToString();

            _contexto.Estudiantes.Add(nuevo);
            _contexto.SaveChanges();

            return Ok(new { mensaje = "Estudiante registrado.", passwordGenerada = nuevo.Password }); // Simulamos el envío de correo devolviéndola aquí
        }

        [HttpPost("asignar-cuota")]
        public IActionResult AsignarCuota([FromBody] Cuota nueva)
        {
            nueva.Estado = "Pendiente";
            _contexto.Cuotas.Add(nueva);
            _contexto.SaveChanges();
            return Ok(new { mensaje = "Cuota asignada." });
        }

        [HttpPut("pagar/{carnet}")]
        public IActionResult PagarDeuda(string carnet)
        {
            var cuotas = _contexto.Cuotas.Where(c => c.CarnetEstudiante == carnet && c.Estado == "Pendiente").ToList();
            foreach (var c in cuotas) c.Estado = "Pagado";
            _contexto.SaveChanges();
            return Ok(new { mensaje = "Solvente." });
        }
    }

    // DTO auxiliar para recibir los datos del login
    public class LoginDTO
    {
        public string Carnet { get; set; }
        public string Password { get; set; }
    }
}
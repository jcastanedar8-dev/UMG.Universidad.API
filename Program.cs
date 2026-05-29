using Microsoft.EntityFrameworkCore;
using UMG.Universidad.API.Models;
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);

// 1. Activar los Controladores (Endpoints)
builder.Services.AddControllers();

// 2. Configurar la Base de Datos en Azure
builder.Services.AddDbContext<UniversidadContext>(opciones =>
    opciones.UseSqlServer(builder.Configuration.GetConnectionString("ConexionNube")));

// 3. Activar la documentación visual
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 💡 EL PUENTE (CORS): Permitir que el Banco consulte la Universidad
builder.Services.AddCors(options => {
    options.AddPolicy("PermitirBanco", policy => {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

// 4. Encender las pantallas de pruebas
app.UseSwagger();
app.UseSwaggerUI();

// 💡 CORRECCIÓN SCALAR: Sintaxis actualizada apuntando a Swagger
app.MapScalarApiReference(opciones =>
{
    opciones.WithOpenApiRoutePattern("/swagger/v1/swagger.json");
});

// Activar el puente de seguridad (Debe ir antes del MapControllers)
app.UseCors("PermitirBanco");

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
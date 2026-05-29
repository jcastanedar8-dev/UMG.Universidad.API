using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace UMG.Universidad.API.Migrations
{
    /// <inheritdoc />
    public partial class AgregadoPasswordAlumno : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Password",
                table: "Estudiantes",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Password",
                table: "Estudiantes");
        }
    }
}

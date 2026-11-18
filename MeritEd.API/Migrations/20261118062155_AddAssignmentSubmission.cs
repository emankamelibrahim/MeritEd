using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MeritEd.API.Migrations
{
    /// <inheritdoc />
    public partial class AddAssignmentSubmission : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SubmissionLink",
                table: "Activities",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SubmissionText",
                table: "Activities",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SubmissionLink",
                table: "Activities");

            migrationBuilder.DropColumn(
                name: "SubmissionText",
                table: "Activities");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddProjectsCrud : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Projects",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CustomerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false),
                    Progress = table.Column<int>(type: "int", nullable: false),
                    Owner = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    StartDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Health = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    UserIdsJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TasksJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TicketIdsJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ActivityJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Projects", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Projects_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Projects_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Projects",
                columns: new[] { "Id", "ActivityJson", "CompanyId", "CreatedAt", "CreatedBy", "CustomerId", "DeletedAt", "Description", "DueDate", "Health", "Name", "Owner", "Progress", "StartDate", "Status", "TasksJson", "TicketIdsJson", "UpdatedAt", "UserIdsJson" },
                values: new object[,]
                {
                    { new Guid("1a8d7212-d434-4c33-b469-b49e979f4581"), "[{\"Id\":\"pa-4\",\"Action\":\"Project created\",\"CreatedAt\":\"2026-04-08T10:00:00\"},{\"Id\":\"pa-5\",\"Action\":\"Task updated: Prepare rollout checklist\",\"CreatedAt\":\"2026-04-10T12:20:00\"}]", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), null, "Launch billing automation and validation rules for the finance team.", new DateTime(2026, 5, 22, 0, 0, 0, 0, DateTimeKind.Unspecified), "Watch", "VAT automation rollout", "Ali Raza", 44, new DateTime(2026, 4, 8, 0, 0, 0, 0, DateTimeKind.Unspecified), "Planning", "[{\"Id\":\"pt-3\",\"Name\":\"Map VAT edge cases\",\"Status\":\"Todo\",\"AssignedUserId\":\"usr-2\"},{\"Id\":\"pt-4\",\"Name\":\"Prepare rollout checklist\",\"Status\":\"In Progress\",\"AssignedUserId\":\"usr-2\"}]", "[\"tic-1043\"]", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "[\"usr-2\"]" },
                    { new Guid("dbb17d68-48ea-4703-9153-a36029f49c5c"), "[{\"Id\":\"pa-1\",\"Action\":\"Project created\",\"CreatedAt\":\"2026-03-18T09:00:00\"},{\"Id\":\"pa-2\",\"Action\":\"Task updated: Review onboarding metrics\",\"CreatedAt\":\"2026-04-09T11:30:00\"}]", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), null, "Build a shared customer health workspace with reporting, SLA views, and onboarding signals.", new DateTime(2026, 5, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), "Healthy", "Customer health cockpit", "Sana Khan", 72, new DateTime(2026, 3, 18, 0, 0, 0, 0, DateTimeKind.Unspecified), "In Progress", "[{\"Id\":\"pt-1\",\"Name\":\"Finalize SLA widget\",\"Status\":\"Done\",\"AssignedUserId\":\"usr-1\"},{\"Id\":\"pt-2\",\"Name\":\"Review onboarding metrics\",\"Status\":\"In Progress\",\"AssignedUserId\":\"usr-1\"}]", "[\"tic-1042\"]", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "[\"usr-1\"]" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CompanyId",
                table: "Projects",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CustomerId",
                table: "Projects",
                column: "CustomerId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Projects");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddTasksCrud : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Tasks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CustomerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    RelatedToType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    RelatedToId = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    AssignedTo = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tasks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Tasks_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Tasks_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Tasks_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Tasks",
                columns: new[] { "Id", "AssignedTo", "CompanyId", "CreatedAt", "CreatedBy", "CustomerId", "DeletedAt", "Description", "DueDate", "ProjectId", "RelatedToId", "RelatedToType", "Status", "Title", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("693efc66-6d88-4937-98fb-e40b0484ec3d"), "Sana Khan", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), null, "Validate onboarding milestones and prepare next-quarter follow-up notes.", new DateTime(2026, 4, 12, 0, 0, 0, 0, DateTimeKind.Unspecified), new Guid("dbb17d68-48ea-4703-9153-a36029f49c5c"), "4f24224d-fd86-4c0a-a7e9-9362c1d14990", "Customer", "In Progress", "Review Q2 onboarding journey", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("f27fcb3f-7f18-4389-850c-989662dc0d8f"), "Ali Raza", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), null, "Review automation edge cases with the finance team before rollout.", new DateTime(2026, 4, 8, 0, 0, 0, 0, DateTimeKind.Unspecified), new Guid("1a8d7212-d434-4c33-b469-b49e979f4581"), "8bc7d2c7-5860-4f6e-a684-67a4441e0638", "Customer", "Done", "Confirm VAT mapping with finance", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_CompanyId",
                table: "Tasks",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_CustomerId",
                table: "Tasks",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Tasks_ProjectId",
                table: "Tasks",
                column: "ProjectId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Tasks");
        }
    }
}

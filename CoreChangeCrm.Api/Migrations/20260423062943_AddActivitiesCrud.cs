using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddActivitiesCrud : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Activities",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LeadId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    ProjectId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    TaskId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    CustomerId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Title = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Priority = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Activities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Activities_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Activities_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Activities_Leads_LeadId",
                        column: x => x.LeadId,
                        principalTable: "Leads",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Activities_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Activities_Tasks_TaskId",
                        column: x => x.TaskId,
                        principalTable: "Tasks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Activities",
                columns: new[] { "Id", "CompanyId", "CreatedAt", "CreatedBy", "CustomerId", "DeletedAt", "Description", "DueDate", "LeadId", "Priority", "ProjectId", "Status", "TaskId", "Title", "Type", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("7593c413-6384-4359-80f2-c59d0f8c235a"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), null, "Align on billing validation checklist before rollout.", new DateTime(2026, 4, 15, 0, 0, 0, 0, DateTimeKind.Unspecified), null, "Medium", new Guid("1a8d7212-d434-4c33-b469-b49e979f4581"), "In Progress", new Guid("f27fcb3f-7f18-4389-850c-989662dc0d8f"), "VAT rollout workshop", "Call", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("ee5bdc71-ff75-44bd-bc7d-07ee7c5d20eb"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), null, "Review onboarding health signals and next-step ownership.", new DateTime(2026, 4, 14, 0, 0, 0, 0, DateTimeKind.Unspecified), null, "High", new Guid("dbb17d68-48ea-4703-9153-a36029f49c5c"), "Not Started", null, "Customer health review", "Meeting", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Activities_CompanyId",
                table: "Activities",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Activities_CustomerId",
                table: "Activities",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Activities_DueDate",
                table: "Activities",
                column: "DueDate");

            migrationBuilder.CreateIndex(
                name: "IX_Activities_LeadId",
                table: "Activities",
                column: "LeadId");

            migrationBuilder.CreateIndex(
                name: "IX_Activities_ProjectId",
                table: "Activities",
                column: "ProjectId");

            migrationBuilder.CreateIndex(
                name: "IX_Activities_TaskId",
                table: "Activities",
                column: "TaskId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Activities");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddTicketsCrud : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Tickets",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CustomerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Subject = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IssueType = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Priority = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Assignee = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tickets", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Tickets_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Tickets_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Tickets",
                columns: new[] { "Id", "Assignee", "CompanyId", "CreatedAt", "CreatedBy", "CustomerId", "DeletedAt", "Description", "IssueType", "Priority", "Status", "Subject", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("4f1342ff-7a19-4933-adfb-49b07b227f58"), "Sana Khan", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 9, 12, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), null, "Customer needs help validating the updated SLA workflow.", "General Support", "High", "In Progress", "Upgrade SLA workflow", new DateTime(2026, 4, 9, 12, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("af8d7e0f-4a7e-456c-8977-099b177f3ec8"), "Ali Raza", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 10, 8, 20, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), null, "Investigate payment sync timeout during the finance rollout.", "Integration", "Critical", "Open", "Payment sync timeout", new DateTime(2026, 4, 10, 8, 20, 0, 0, DateTimeKind.Unspecified) }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_Assignee",
                table: "Tickets",
                column: "Assignee");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_CompanyId",
                table: "Tickets",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_CustomerId",
                table: "Tickets",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_Priority",
                table: "Tickets",
                column: "Priority");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_Status",
                table: "Tickets",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Tickets_UpdatedAt",
                table: "Tickets",
                column: "UpdatedAt");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Tickets");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddCompaniesAndPermissions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Companies",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    Accent = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Customers = table.Column<int>(type: "int", nullable: false),
                    Revenue = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Companies", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RolePermissions",
                columns: table => new
                {
                    RoleId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Module = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    View = table.Column<bool>(type: "bit", nullable: false),
                    Create = table.Column<bool>(type: "bit", nullable: false),
                    Edit = table.Column<bool>(type: "bit", nullable: false),
                    Delete = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RolePermissions", x => new { x.RoleId, x.Module });
                    table.ForeignKey(
                        name: "FK_RolePermissions_Roles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "Roles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UserCompanies",
                columns: table => new
                {
                    UserId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UserCompanies", x => new { x.UserId, x.CompanyId });
                    table.ForeignKey(
                        name: "FK_UserCompanies_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UserCompanies_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Companies",
                columns: new[] { "Id", "Accent", "Customers", "Description", "Name", "Revenue" },
                values: new object[,]
                {
                    { new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "bg-emerald-600", 18, "Payments and compliance workflows", "Spearhead Consulting AB", 141000m },
                    { new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "bg-slate-900", 24, "Support and success accounts", "Implema BI AB", 182000m },
                    { new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), "bg-sky-600", 15, "Project delivery accounts", "FocalPay Sweden AB", 118000m },
                    { new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), "bg-amber-500", 31, "Core internal and enterprise customers", "Core Change AB", 224000m }
                });

            migrationBuilder.InsertData(
                table: "RolePermissions",
                columns: new[] { "Module", "RoleId", "Create", "Delete", "Edit", "View" },
                values: new object[,]
                {
                    { "Companies", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Customers", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Dashboard", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Invoices", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Projects", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Reports", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Tasks", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Tickets", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Users", new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"), true, true, true, true },
                    { "Companies", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Customers", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), true, false, true, true },
                    { "Dashboard", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Invoices", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Projects", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Reports", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Tasks", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), true, false, true, true },
                    { "Tickets", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), true, false, true, true },
                    { "Users", new Guid("c28956e5-4c37-4db4-b499-10a747424700"), false, false, false, true },
                    { "Companies", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, true },
                    { "Customers", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, true },
                    { "Dashboard", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, true },
                    { "Invoices", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, true },
                    { "Projects", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), true, false, true, true },
                    { "Reports", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, true },
                    { "Tasks", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), true, false, true, true },
                    { "Tickets", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), true, false, true, true },
                    { "Users", new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"), false, false, false, false },
                    { "Companies", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), true, false, true, true },
                    { "Customers", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), true, false, true, true },
                    { "Dashboard", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, true },
                    { "Invoices", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), true, false, false, true },
                    { "Projects", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, true },
                    { "Reports", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, true },
                    { "Tasks", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, true },
                    { "Tickets", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, true },
                    { "Users", new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"), false, false, false, false }
                });

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"),
                column: "Description",
                value: "Full workspace access across every CRM module.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("c28956e5-4c37-4db4-b499-10a747424700"),
                column: "Description",
                value: "Customer-facing access with limited destructive actions.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"),
                column: "Description",
                value: "Delivery and implementation access across active workspaces.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"),
                column: "Description",
                value: "Pipeline and customer growth access with limited operations controls.");

            migrationBuilder.CreateIndex(
                name: "IX_Companies_Name",
                table: "Companies",
                column: "Name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UserCompanies_CompanyId",
                table: "UserCompanies",
                column: "CompanyId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RolePermissions");

            migrationBuilder.DropTable(
                name: "UserCompanies");

            migrationBuilder.DropTable(
                name: "Companies");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("50ee6e17-df85-4acb-b86e-fa2fcd4ce641"),
                column: "Description",
                value: "Seeded from the existing frontend role catalog.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("c28956e5-4c37-4db4-b499-10a747424700"),
                column: "Description",
                value: "Seeded from the existing frontend role catalog.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("e67df0fb-929f-4c61-9b07-d7157b0e1bbb"),
                column: "Description",
                value: "Seeded from the existing frontend role catalog.");

            migrationBuilder.UpdateData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("f4c9b51c-ef51-4062-a50b-47d47667672f"),
                column: "Description",
                value: "Seeded from the existing frontend role catalog.");
        }
    }
}

using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class RemoveCompanySummaryColumns : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Customers",
                table: "Companies");

            migrationBuilder.DropColumn(
                name: "Revenue",
                table: "Companies");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Customers",
                table: "Companies",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "Revenue",
                table: "Companies",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.UpdateData(
                table: "Companies",
                keyColumn: "Id",
                keyValue: new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"),
                columns: new[] { "Customers", "Revenue" },
                values: new object[] { 18, 141000m });

            migrationBuilder.UpdateData(
                table: "Companies",
                keyColumn: "Id",
                keyValue: new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"),
                columns: new[] { "Customers", "Revenue" },
                values: new object[] { 24, 182000m });

            migrationBuilder.UpdateData(
                table: "Companies",
                keyColumn: "Id",
                keyValue: new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"),
                columns: new[] { "Customers", "Revenue" },
                values: new object[] { 15, 118000m });

            migrationBuilder.UpdateData(
                table: "Companies",
                keyColumn: "Id",
                keyValue: new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"),
                columns: new[] { "Customers", "Revenue" },
                values: new object[] { 31, 224000m });
        }
    }
}

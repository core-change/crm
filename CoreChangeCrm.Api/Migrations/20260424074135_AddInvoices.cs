using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddInvoices : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Invoices",
                columns: table => new
                {
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    InvoiceNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CustomerId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    InvoiceDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    VatRate = table.Column<int>(type: "int", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    DueDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PdfUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Invoices", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Invoices_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Invoices_Customers_CustomerId",
                        column: x => x.CustomerId,
                        principalTable: "Customers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "InvoiceLineItems",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    InvoiceId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Label = table.Column<string>(type: "nvarchar(250)", maxLength: 250, nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Total = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_InvoiceLineItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_InvoiceLineItems_Invoices_InvoiceId",
                        column: x => x.InvoiceId,
                        principalTable: "Invoices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Invoices",
                columns: new[] { "Id", "Amount", "CompanyId", "CreatedAt", "CreatedBy", "CustomerId", "DeletedAt", "DueDate", "InvoiceDate", "InvoiceNumber", "PdfUrl", "Status", "UpdatedAt", "VatRate" },
                values: new object[,]
                {
                    { new Guid("3d9775ad-20d2-4452-85b1-85da7874f1f3"), 5400m, new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), null, new DateTime(2026, 4, 16, 0, 0, 0, 0, DateTimeKind.Unspecified), new DateTime(2026, 4, 4, 0, 0, 0, 0, DateTimeKind.Unspecified), "inv-3002", "generated-client-side", "Pending", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), 12 },
                    { new Guid("71fb3cb7-c32b-4177-a052-a8860aa47108"), 8400m, new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), null, new DateTime(2026, 4, 21, 0, 0, 0, 0, DateTimeKind.Unspecified), new DateTime(2026, 4, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "inv-3001", "generated-client-side", "Paid", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), 25 }
                });

            migrationBuilder.InsertData(
                table: "InvoiceLineItems",
                columns: new[] { "Id", "InvoiceId", "Label", "Price", "Quantity", "Total" },
                values: new object[,]
                {
                    { new Guid("1fcc6eae-3d14-4ea1-aa3d-bb9344fab7dd"), new Guid("71fb3cb7-c32b-4177-a052-a8860aa47108"), "POS Subscription", 5000m, 1, 5000m },
                    { new Guid("3f0b74d8-b25d-47ff-ab36-fa70f74ba0c7"), new Guid("3d9775ad-20d2-4452-85b1-85da7874f1f3"), "POS Subscription", 4200m, 1, 4200m },
                    { new Guid("4f6eb56c-a264-4927-b93a-0b210fdc5ef8"), new Guid("3d9775ad-20d2-4452-85b1-85da7874f1f3"), "Support", 1200m, 1, 1200m },
                    { new Guid("bb0241e6-41af-4df0-af45-6ceb1f31e1d5"), new Guid("71fb3cb7-c32b-4177-a052-a8860aa47108"), "Support", 3400m, 1, 3400m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_InvoiceLineItems_InvoiceId",
                table: "InvoiceLineItems",
                column: "InvoiceId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_CompanyId",
                table: "Invoices",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_CustomerId",
                table: "Invoices",
                column: "CustomerId");

            migrationBuilder.CreateIndex(
                name: "IX_Invoices_InvoiceNumber",
                table: "Invoices",
                column: "InvoiceNumber",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "InvoiceLineItems");

            migrationBuilder.DropTable(
                name: "Invoices");
        }
    }
}

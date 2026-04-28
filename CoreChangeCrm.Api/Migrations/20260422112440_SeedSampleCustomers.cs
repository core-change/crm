using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedSampleCustomers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "Customers",
                columns: new[] { "Id", "AddressLine1", "AddressLine2", "BillingAddress", "BillingContact", "BillingEmail", "City", "CleancashPeriod", "CleancashStartDate", "CompanyId", "Contact", "Country", "CreatedAt", "CreatedBy", "DeletedAt", "Email", "Industry", "InstallationAddress", "InternalNotes", "InvoiceEmail", "JoinedAt", "LicenseAgreement", "MoblinkGuid", "Name", "PaymentTerms", "Phone", "PortalAccess", "PostalCode", "PreferredLanguage", "PremiumSmsProfitPercent", "SmsCostInclOre", "SmsEnabled", "SmsNumber", "SmsOptIn", "State", "Status", "TechnicalContactEmail", "TechnicalContactPerson", "TechnicalContactPhoneNumber", "Timezone", "UpdatedAt", "Value", "VatNumber" },
                values: new object[,]
                {
                    { new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"), "", "", "", "Emma Carter", "emma@northwindlabs.com", "", "Yearly", null, new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "Emma Carter", "Sweden", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", null, "emma@northwindlabs.com", "Healthcare", "", "", "emma@northwindlabs.com", new DateTime(2025, 11, 10, 0, 0, 0, 0, DateTimeKind.Unspecified), "No", "00000000-0000-0000-0000-000000000000", "Northwind Labs", "30 days", "+46 70 112 2201", true, "", "English", 0m, 0m, false, "+46 70 112 2201", false, "", "Active", "", "", "", "Europe/Stockholm", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), 26000m, "" },
                    { new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"), "", "", "", "Noah Dean", "noah@brightledger.io", "", "Yearly", null, new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "Noah Dean", "Sweden", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), "Admin", null, "noah@brightledger.io", "Fintech", "", "", "noah@brightledger.io", new DateTime(2026, 1, 14, 0, 0, 0, 0, DateTimeKind.Unspecified), "No", "00000000-0000-0000-0000-000000000000", "Bright Ledger", "30 days", "+46 70 112 2202", true, "", "English", 0m, 0m, false, "+46 70 112 2202", false, "", "Onboarding", "", "", "", "Europe/Stockholm", new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), 18000m, "" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: new Guid("4f24224d-fd86-4c0a-a7e9-9362c1d14990"));

            migrationBuilder.DeleteData(
                table: "Customers",
                keyColumn: "Id",
                keyValue: new Guid("8bc7d2c7-5860-4f6e-a684-67a4441e0638"));
        }
    }
}

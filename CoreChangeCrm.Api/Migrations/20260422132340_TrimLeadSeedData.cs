using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class TrimLeadSeedData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("4cd6d083-2c1b-4257-8763-8d84f2c02060"),
                columns: new[] { "ActivityJson", "CompanyId", "CompanyName", "Contact", "CreatedAt", "Email", "Industry", "Notes", "Phone", "StageId", "UpdatedAt", "Value" },
                values: new object[] { "[{\"Id\":\"lead-5-a2\",\"Action\":\"Customer conversion pending\",\"CreatedAt\":\"2026-04-12T17:00:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-5-a1\",\"Action\":\"Lead moved into negotiation\",\"CreatedAt\":\"2026-04-10T16:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "Harbor Clinical", "Amina Yusuf", new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), "amina@harborclinical.se", "Healthcare", "Ready for onboarding once legal signs the final purchase order.", "+46 70 112 2215", new Guid("f79b7e64-e04a-4694-ba1c-6430d64e1c3b"), new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), 134000m });

            migrationBuilder.DeleteData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("6e7af3e7-9ca8-4d31-9550-f1f8de9309ef"));

            migrationBuilder.DeleteData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("6fef68a4-5bca-48ee-a17d-b2b8cf8e7a1d"));

            migrationBuilder.DeleteData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("eb677ed2-a4e0-4f75-93ab-cf1bf7bef3d8"));

            migrationBuilder.DeleteData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("f517732e-d7ee-4262-bcc3-408e0f433eec"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("17552363-9ad3-458b-a966-5fcf997410ea"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("58b4c8f2-e2a4-4f4f-9753-cd3f5f179174"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("6557990e-4c61-422a-98c3-c25f85cfbaa1"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("9265d6cc-36f0-4dc6-9d5e-4949862c4a95"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("c905d3d5-3a26-4eb8-bb29-0145fc8610d2"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("e175f346-81fe-4520-b937-77ca1b4b9bc2"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("e6f3980c-b935-4ca8-8565-3e5a00cff5c4"));

            migrationBuilder.DeleteData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("ffbf4fd1-f103-4f07-a68a-67af699be33f"));

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("14884fdd-8f53-432e-ab6b-88f73954c820"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("2e08f2ee-0f22-4408-bf81-024f3e6f53df"),
                column: "Order",
                value: 3);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6"),
                column: "Order",
                value: 3);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("7c60ae3c-c6cb-4083-8af3-77f5cdb8f664"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("8508f169-03d8-4822-9d6e-07cae6d62094"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("a4e42717-e708-45f0-b1c5-f76d60f4bf56"),
                column: "Order",
                value: 3);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("b9c7264b-9e6b-4b2f-8e64-9181c0887d27"),
                column: "Order",
                value: 2);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("bf44ee6d-7e89-4c3d-b682-dfd0a3d80cff"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("da91ca4b-b13a-44cf-bddd-bfe510c3dd0a"),
                column: "Order",
                value: 2);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("e4f8837d-e2ca-4400-a3b3-dcc8f0850e35"),
                column: "Order",
                value: 3);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("f79b7e64-e04a-4694-ba1c-6430d64e1c3b"),
                column: "Order",
                value: 2);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("fa45af26-86a6-4b87-9127-e3bd1f7e3ae5"),
                column: "Order",
                value: 2);

        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("14884fdd-8f53-432e-ab6b-88f73954c820"),
                column: "Order",
                value: 6);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("2e08f2ee-0f22-4408-bf81-024f3e6f53df"),
                column: "Order",
                value: 5);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6"),
                column: "Order",
                value: 5);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("7c60ae3c-c6cb-4083-8af3-77f5cdb8f664"),
                column: "Order",
                value: 6);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("8508f169-03d8-4822-9d6e-07cae6d62094"),
                column: "Order",
                value: 6);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("a4e42717-e708-45f0-b1c5-f76d60f4bf56"),
                column: "Order",
                value: 5);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("b9c7264b-9e6b-4b2f-8e64-9181c0887d27"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("bf44ee6d-7e89-4c3d-b682-dfd0a3d80cff"),
                column: "Order",
                value: 6);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("da91ca4b-b13a-44cf-bddd-bfe510c3dd0a"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("e4f8837d-e2ca-4400-a3b3-dcc8f0850e35"),
                column: "Order",
                value: 5);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("f79b7e64-e04a-4694-ba1c-6430d64e1c3b"),
                column: "Order",
                value: 4);

            migrationBuilder.UpdateData(
                table: "LeadStages",
                keyColumn: "Id",
                keyValue: new Guid("fa45af26-86a6-4b87-9127-e3bd1f7e3ae5"),
                column: "Order",
                value: 4);

            migrationBuilder.InsertData(
                table: "LeadStages",
                columns: new[] { "Id", "CompanyId", "CreatedAt", "DeletedAt", "Name", "Order", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("17552363-9ad3-458b-a966-5fcf997410ea"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("58b4c8f2-e2a4-4f4f-9753-cd3f5f179174"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("6557990e-4c61-422a-98c3-c25f85cfbaa1"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("9265d6cc-36f0-4dc6-9d5e-4949862c4a95"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("c905d3d5-3a26-4eb8-bb29-0145fc8610d2"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("e175f346-81fe-4520-b937-77ca1b4b9bc2"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("e6f3980c-b935-4ca8-8565-3e5a00cff5c4"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("ffbf4fd1-f103-4f07-a68a-67af699be33f"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) }
                });

            migrationBuilder.UpdateData(
                table: "Leads",
                keyColumn: "Id",
                keyValue: new Guid("4cd6d083-2c1b-4257-8763-8d84f2c02060"),
                columns: new[] { "ActivityJson", "CompanyId", "CompanyName", "Contact", "CreatedAt", "Email", "Industry", "Notes", "Phone", "StageId", "UpdatedAt", "Value" },
                values: new object[] { "[{\"Id\":\"lead-2-a2\",\"Action\":\"Qualification notes updated\",\"CreatedAt\":\"2026-04-12T11:25:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-2-a1\",\"Action\":\"Lead added from referral\",\"CreatedAt\":\"2026-04-09T08:20:00\",\"CreatedBy\":\"Admin\"}]", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "Ledger Loop", "Jonas Lind", new DateTime(2026, 4, 12, 11, 25, 0, 0, DateTimeKind.Unspecified), "jonas@ledgerloop.io", "Fintech", "Referred by an existing customer for invoice automation and VAT workflows.", "+46 70 112 2212", new Guid("c905d3d5-3a26-4eb8-bb29-0145fc8610d2"), new DateTime(2026, 4, 12, 11, 25, 0, 0, DateTimeKind.Unspecified), 92000m });

            migrationBuilder.InsertData(
                table: "Leads",
                columns: new[] { "Id", "ActivityJson", "CompanyId", "CompanyName", "Contact", "CreatedAt", "CreatedBy", "DeletedAt", "Email", "Industry", "Notes", "Phone", "Source", "StageId", "UpdatedAt", "Value" },
                values: new object[,]
                {
                    { new Guid("6e7af3e7-9ca8-4d31-9550-f1f8de9309ef"), "[{\"Id\":\"lead-4-a2\",\"Action\":\"Pricing discussion moved to procurement\",\"CreatedAt\":\"2026-04-12T09:40:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-4-a1\",\"Action\":\"Proposal sent\",\"CreatedAt\":\"2026-04-07T14:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), "Northgate Retail", "Sara Holm", new DateTime(2026, 4, 12, 9, 40, 0, 0, DateTimeKind.Unspecified), "Admin", null, "sara@northgateretail.com", "Retail", "Commercial review is active. They want rollout support included in the first phase.", "+46 70 112 2214", "Website", new Guid("b9c7264b-9e6b-4b2f-8e64-9181c0887d27"), new DateTime(2026, 4, 12, 9, 40, 0, 0, DateTimeKind.Unspecified), 116000m },
                    { new Guid("6fef68a4-5bca-48ee-a17d-b2b8cf8e7a1d"), "[{\"Id\":\"lead-5-a2\",\"Action\":\"Customer conversion pending\",\"CreatedAt\":\"2026-04-12T17:00:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-5-a1\",\"Action\":\"Lead marked as won\",\"CreatedAt\":\"2026-04-10T16:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "Harbor Clinical", "Amina Yusuf", new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), "Admin", null, "amina@harborclinical.se", "Healthcare", "Ready for onboarding once legal signs the final purchase order.", "+46 70 112 2215", "Referral", new Guid("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6"), new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), 134000m },
                    { new Guid("f517732e-d7ee-4262-bcc3-408e0f433eec"), "[{\"Id\":\"lead-6-a1\",\"Action\":\"Lead marked as lost\",\"CreatedAt\":\"2026-04-11T12:05:00\",\"CreatedBy\":\"Admin\"}]", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "Signal Foundry", "Erik Dahl", new DateTime(2026, 4, 11, 12, 5, 0, 0, DateTimeKind.Unspecified), "Admin", null, "erik@signalfoundry.dev", "SaaS", "Budget shifted to another initiative this quarter.", "+46 70 112 2216", "Other", new Guid("8508f169-03d8-4822-9d6e-07cae6d62094"), new DateTime(2026, 4, 11, 12, 5, 0, 0, DateTimeKind.Unspecified), 48000m },
                    { new Guid("eb677ed2-a4e0-4f75-93ab-cf1bf7bef3d8"), "[{\"Id\":\"lead-3-a2\",\"Action\":\"Solution fit deck shared\",\"CreatedAt\":\"2026-04-10T15:30:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-3-a1\",\"Action\":\"Initial outreach sent\",\"CreatedAt\":\"2026-04-08T10:00:00\",\"CreatedBy\":\"Admin\"}]", new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), "Field Atlas", "Mira Novak", new DateTime(2026, 4, 10, 15, 30, 0, 0, DateTimeKind.Unspecified), "Admin", null, "mira@fieldatlas.eu", "Logistics", "Needs a tailored workspace and multi-team onboarding plan before procurement review.", "+46 70 112 2213", "Cold Call", new Guid("e6f3980c-b935-4ca8-8565-3e5a00cff5c4"), new DateTime(2026, 4, 10, 15, 30, 0, 0, DateTimeKind.Unspecified), 54000m }
                });
        }
    }
}

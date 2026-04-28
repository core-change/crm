using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace CoreChangeCrm.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddLeadPipelineCrud : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "LeadStages",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Order = table.Column<int>(type: "int", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LeadStages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LeadStages_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Leads",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    StageId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CompanyName = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Contact = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Email = table.Column<string>(type: "nvarchar(256)", maxLength: 256, nullable: false),
                    Phone = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Industry = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    Source = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Value = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(4000)", maxLength: 4000, nullable: false),
                    ActivityJson = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false),
                    DeletedAt = table.Column<DateTime>(type: "datetime2", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Leads", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Leads_Companies_CompanyId",
                        column: x => x.CompanyId,
                        principalTable: "Companies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Leads_LeadStages_StageId",
                        column: x => x.StageId,
                        principalTable: "LeadStages",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "LeadStages",
                columns: new[] { "Id", "CompanyId", "CreatedAt", "DeletedAt", "Name", "Order", "UpdatedAt" },
                values: new object[,]
                {
                    { new Guid("14884fdd-8f53-432e-ab6b-88f73954c820"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Lost", 6, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("17552363-9ad3-458b-a966-5fcf997410ea"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("2e08f2ee-0f22-4408-bf81-024f3e6f53df"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Won", 5, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Won", 5, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("4c64c77d-a5d5-4083-b53e-d2e541fbf512"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Identify", 1, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("58b4c8f2-e2a4-4f4f-9753-cd3f5f179174"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("62c8c8d4-b58d-43fe-a35d-0140e665f3d7"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Identify", 1, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("6557990e-4c61-422a-98c3-c25f85cfbaa1"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("7c60ae3c-c6cb-4083-8af3-77f5cdb8f664"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Lost", 6, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("8508f169-03d8-4822-9d6e-07cae6d62094"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Lost", 6, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("9265d6cc-36f0-4dc6-9d5e-4949862c4a95"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("a4e42717-e708-45f0-b1c5-f76d60f4bf56"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Won", 5, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("b326d179-6df3-4b8a-8860-e56779d1d9a4"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Identify", 1, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("b9c7264b-9e6b-4b2f-8e64-9181c0887d27"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Negotiate", 4, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("bf44ee6d-7e89-4c3d-b682-dfd0a3d80cff"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Lost", 6, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("c905d3d5-3a26-4eb8-bb29-0145fc8610d2"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Qualify", 2, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("ce4fbd4d-f2ca-455b-9aa2-94a390307302"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Identify", 1, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("da91ca4b-b13a-44cf-bddd-bfe510c3dd0a"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Negotiate", 4, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("e175f346-81fe-4520-b937-77ca1b4b9bc2"), new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("e4f8837d-e2ca-4400-a3b3-dcc8f0850e35"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Won", 5, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("e6f3980c-b935-4ca8-8565-3e5a00cff5c4"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("f79b7e64-e04a-4694-ba1c-6430d64e1c3b"), new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Negotiate", 4, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("fa45af26-86a6-4b87-9127-e3bd1f7e3ae5"), new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Negotiate", 4, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) },
                    { new Guid("ffbf4fd1-f103-4f07-a68a-67af699be33f"), new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified), null, "Develop", 3, new DateTime(2026, 4, 22, 10, 0, 0, 0, DateTimeKind.Unspecified) }
                });

            migrationBuilder.InsertData(
                table: "Leads",
                columns: new[] { "Id", "ActivityJson", "CompanyId", "CompanyName", "Contact", "CreatedAt", "CreatedBy", "DeletedAt", "Email", "Industry", "Notes", "Phone", "Source", "StageId", "UpdatedAt", "Value" },
                values: new object[,]
                {
                    { new Guid("4cd6d083-2c1b-4257-8763-8d84f2c02060"), "[{\"Id\":\"lead-2-a2\",\"Action\":\"Qualification notes updated\",\"CreatedAt\":\"2026-04-12T11:25:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-2-a1\",\"Action\":\"Lead added from referral\",\"CreatedAt\":\"2026-04-09T08:20:00\",\"CreatedBy\":\"Admin\"}]", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "Ledger Loop", "Jonas Lind", new DateTime(2026, 4, 12, 11, 25, 0, 0, DateTimeKind.Unspecified), "Admin", null, "jonas@ledgerloop.io", "Fintech", "Referred by an existing customer for invoice automation and VAT workflows.", "+46 70 112 2212", "Referral", new Guid("c905d3d5-3a26-4eb8-bb29-0145fc8610d2"), new DateTime(2026, 4, 12, 11, 25, 0, 0, DateTimeKind.Unspecified), 92000m },
                    { new Guid("6e7af3e7-9ca8-4d31-9550-f1f8de9309ef"), "[{\"Id\":\"lead-4-a2\",\"Action\":\"Pricing discussion moved to procurement\",\"CreatedAt\":\"2026-04-12T09:40:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-4-a1\",\"Action\":\"Proposal sent\",\"CreatedAt\":\"2026-04-07T14:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"), "Northgate Retail", "Sara Holm", new DateTime(2026, 4, 12, 9, 40, 0, 0, DateTimeKind.Unspecified), "Admin", null, "sara@northgateretail.com", "Retail", "Commercial review is active. They want rollout support included in the first phase.", "+46 70 112 2214", "Website", new Guid("b9c7264b-9e6b-4b2f-8e64-9181c0887d27"), new DateTime(2026, 4, 12, 9, 40, 0, 0, DateTimeKind.Unspecified), 116000m },
                    { new Guid("6fef68a4-5bca-48ee-a17d-b2b8cf8e7a1d"), "[{\"Id\":\"lead-5-a2\",\"Action\":\"Customer conversion pending\",\"CreatedAt\":\"2026-04-12T17:00:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-5-a1\",\"Action\":\"Lead marked as won\",\"CreatedAt\":\"2026-04-10T16:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "Harbor Clinical", "Amina Yusuf", new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), "Admin", null, "amina@harborclinical.se", "Healthcare", "Ready for onboarding once legal signs the final purchase order.", "+46 70 112 2215", "Referral", new Guid("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6"), new DateTime(2026, 4, 12, 17, 0, 0, 0, DateTimeKind.Unspecified), 134000m },
                    { new Guid("8b0ef056-f33e-4bd8-9f0c-a49747af1f80"), "[{\"Id\":\"lead-1-a2\",\"Action\":\"Discovery call scheduled\",\"CreatedAt\":\"2026-04-12T13:45:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-1-a1\",\"Action\":\"Lead created from website inquiry\",\"CreatedAt\":\"2026-04-11T09:10:00\",\"CreatedBy\":\"Admin\"}]", new Guid("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"), "Polar Metrics", "Ida Berg", new DateTime(2026, 4, 12, 13, 45, 0, 0, DateTimeKind.Unspecified), "Admin", null, "ida@polarmetrics.se", "Analytics", "Inbound demo request focused on customer health reporting and SLA visibility.", "+46 70 112 2211", "Website", new Guid("4c64c77d-a5d5-4083-b53e-d2e541fbf512"), new DateTime(2026, 4, 12, 13, 45, 0, 0, DateTimeKind.Unspecified), 68000m },
                    { new Guid("eb677ed2-a4e0-4f75-93ab-cf1bf7bef3d8"), "[{\"Id\":\"lead-3-a2\",\"Action\":\"Solution fit deck shared\",\"CreatedAt\":\"2026-04-10T15:30:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-3-a1\",\"Action\":\"Initial outreach sent\",\"CreatedAt\":\"2026-04-08T10:00:00\",\"CreatedBy\":\"Admin\"}]", new Guid("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"), "Field Atlas", "Mira Novak", new DateTime(2026, 4, 10, 15, 30, 0, 0, DateTimeKind.Unspecified), "Admin", null, "mira@fieldatlas.eu", "Logistics", "Needs a tailored workspace and multi-team onboarding plan before procurement review.", "+46 70 112 2213", "Cold Call", new Guid("e6f3980c-b935-4ca8-8565-3e5a00cff5c4"), new DateTime(2026, 4, 10, 15, 30, 0, 0, DateTimeKind.Unspecified), 54000m },
                    { new Guid("f517732e-d7ee-4262-bcc3-408e0f433eec"), "[{\"Id\":\"lead-6-a1\",\"Action\":\"Lead marked as lost\",\"CreatedAt\":\"2026-04-11T12:05:00\",\"CreatedBy\":\"Admin\"}]", new Guid("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"), "Signal Foundry", "Erik Dahl", new DateTime(2026, 4, 11, 12, 5, 0, 0, DateTimeKind.Unspecified), "Admin", null, "erik@signalfoundry.dev", "SaaS", "Budget shifted to another initiative this quarter.", "+46 70 112 2216", "Other", new Guid("8508f169-03d8-4822-9d6e-07cae6d62094"), new DateTime(2026, 4, 11, 12, 5, 0, 0, DateTimeKind.Unspecified), 48000m }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Leads_CompanyId",
                table: "Leads",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Leads_StageId",
                table: "Leads",
                column: "StageId");

            migrationBuilder.CreateIndex(
                name: "IX_LeadStages_CompanyId_Name",
                table: "LeadStages",
                columns: new[] { "CompanyId", "Name" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Leads");

            migrationBuilder.DropTable(
                name: "LeadStages");
        }
    }
}

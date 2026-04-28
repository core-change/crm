using CoreChangeCrm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CoreChangeCrm.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();

    public DbSet<Role> Roles => Set<Role>();

    public DbSet<UserRole> UserRoles => Set<UserRole>();

    public DbSet<Company> Companies => Set<Company>();

    public DbSet<Customer> Customers => Set<Customer>();

    public DbSet<Invoice> Invoices => Set<Invoice>();

    public DbSet<InvoiceLineItem> InvoiceLineItems => Set<InvoiceLineItem>();

    public DbSet<Project> Projects => Set<Project>();

    public DbSet<TaskItem> Tasks => Set<TaskItem>();

    public DbSet<Ticket> Tickets => Set<Ticket>();

    public DbSet<Activity> Activities => Set<Activity>();

    public DbSet<Lead> Leads => Set<Lead>();

    public DbSet<LeadStage> LeadStages => Set<LeadStage>();

    public DbSet<UserCompany> UserCompanies => Set<UserCompany>();

    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();

    public DbSet<WorkspaceSetting> WorkspaceSettings => Set<WorkspaceSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.ToTable("Users");
            entity.HasKey(user => user.Id);
            entity.Property(user => user.Email).IsRequired().HasMaxLength(256);
            entity.Property(user => user.PasswordHash).IsRequired();
            entity.Property(user => user.PayloadJson).IsRequired();
            entity.Property(user => user.IsActive).HasDefaultValue(true);
            entity.Property(user => user.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(user => user.Email).IsUnique();
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.ToTable("Roles");
            entity.HasKey(role => role.Id);
            entity.Property(role => role.Name).IsRequired().HasMaxLength(100);
            entity.Property(role => role.Description).HasMaxLength(500);
            entity.HasIndex(role => role.Name).IsUnique();
        });

        modelBuilder.Entity<Company>(entity =>
        {
            entity.ToTable("Companies");
            entity.HasKey(company => company.Id);
            entity.Property(company => company.Name).IsRequired().HasMaxLength(150);
            entity.Property(company => company.Description).HasMaxLength(500);
            entity.Property(company => company.Accent).HasMaxLength(100);
            entity.Property(company => company.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(company => company.Name)
                .IsUnique()
                .HasFilter("[IsDeleted] = 0");
        });

        modelBuilder.Entity<Customer>(entity =>
        {
            entity.ToTable("Customers");
            entity.HasKey(customer => customer.Id);
            entity.Property(customer => customer.Name).IsRequired().HasMaxLength(150);
            entity.Property(customer => customer.Contact).IsRequired().HasMaxLength(150);
            entity.Property(customer => customer.Phone).HasMaxLength(50);
            entity.Property(customer => customer.Email).IsRequired().HasMaxLength(256);
            entity.Property(customer => customer.TechnicalContactPerson).HasMaxLength(150);
            entity.Property(customer => customer.TechnicalContactEmail).HasMaxLength(256);
            entity.Property(customer => customer.TechnicalContactPhoneNumber).HasMaxLength(50);
            entity.Property(customer => customer.Status).IsRequired().HasMaxLength(50);
            entity.Property(customer => customer.Industry).HasMaxLength(150);
            entity.Property(customer => customer.Value).HasColumnType("decimal(18,2)");
            entity.Property(customer => customer.AddressLine1).HasMaxLength(250);
            entity.Property(customer => customer.AddressLine2).HasMaxLength(250);
            entity.Property(customer => customer.City).HasMaxLength(100);
            entity.Property(customer => customer.State).HasMaxLength(100);
            entity.Property(customer => customer.PostalCode).HasMaxLength(50);
            entity.Property(customer => customer.Country).HasMaxLength(100);
            entity.Property(customer => customer.BillingContact).HasMaxLength(150);
            entity.Property(customer => customer.BillingEmail).HasMaxLength(256);
            entity.Property(customer => customer.InstallationAddress).HasMaxLength(250);
            entity.Property(customer => customer.BillingAddress).HasMaxLength(250);
            entity.Property(customer => customer.InvoiceEmail).HasMaxLength(256);
            entity.Property(customer => customer.LicenseAgreement).HasMaxLength(100);
            entity.Property(customer => customer.SmsCostInclOre).HasColumnType("decimal(18,2)");
            entity.Property(customer => customer.PremiumSmsProfitPercent).HasColumnType("decimal(18,2)");
            entity.Property(customer => customer.CleancashPeriod).HasMaxLength(100);
            entity.Property(customer => customer.MoblinkGuid).HasMaxLength(100);
            entity.Property(customer => customer.VatNumber).HasMaxLength(100);
            entity.Property(customer => customer.PaymentTerms).HasMaxLength(100);
            entity.Property(customer => customer.SmsNumber).HasMaxLength(50);
            entity.Property(customer => customer.PreferredLanguage).HasMaxLength(100);
            entity.Property(customer => customer.Timezone).HasMaxLength(100);
            entity.Property(customer => customer.InternalNotes).HasMaxLength(4000);
            entity.Property(customer => customer.CreatedBy).HasMaxLength(150);
            entity.Property(customer => customer.IsDeleted).HasDefaultValue(false);

            entity.HasOne(customer => customer.Company)
                .WithMany(company => company.Customers)
                .HasForeignKey(customer => customer.CompanyId);
        });

        modelBuilder.Entity<Invoice>(entity =>
        {
            entity.ToTable("Invoices");
            entity.HasKey(invoice => invoice.Id);
            entity.Property(invoice => invoice.InvoiceNumber).IsRequired().HasMaxLength(50);
            entity.Property(invoice => invoice.Amount).HasColumnType("decimal(18,2)");
            entity.Property(invoice => invoice.Status).IsRequired().HasMaxLength(50);
            entity.Property(invoice => invoice.PdfUrl).HasMaxLength(500);
            entity.Property(invoice => invoice.CreatedBy).HasMaxLength(150);
            entity.Property(invoice => invoice.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(invoice => invoice.InvoiceNumber).IsUnique();

            entity.HasOne(invoice => invoice.Company)
                .WithMany(company => company.Invoices)
                .HasForeignKey(invoice => invoice.CompanyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(invoice => invoice.Customer)
                .WithMany(customer => customer.Invoices)
                .HasForeignKey(invoice => invoice.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<InvoiceLineItem>(entity =>
        {
            entity.ToTable("InvoiceLineItems");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Label).IsRequired().HasMaxLength(250);
            entity.Property(item => item.Price).HasColumnType("decimal(18,2)");
            entity.Property(item => item.Total).HasColumnType("decimal(18,2)");

            entity.HasOne(item => item.Invoice)
                .WithMany(invoice => invoice.Items)
                .HasForeignKey(item => item.InvoiceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.ToTable("Projects");
            entity.HasKey(project => project.Id);
            entity.Property(project => project.Name).IsRequired().HasMaxLength(150);
            entity.Property(project => project.Description).HasMaxLength(4000);
            entity.Property(project => project.Owner).HasMaxLength(150);
            entity.Property(project => project.Status).IsRequired().HasMaxLength(50);
            entity.Property(project => project.Health).IsRequired().HasMaxLength(50);
            entity.Property(project => project.UserIdsJson).IsRequired();
            entity.Property(project => project.TasksJson).IsRequired();
            entity.Property(project => project.TicketIdsJson).IsRequired();
            entity.Property(project => project.ActivityJson).IsRequired();
            entity.Property(project => project.CreatedBy).HasMaxLength(150);
            entity.Property(project => project.IsDeleted).HasDefaultValue(false);

            entity.HasOne(project => project.Company)
                .WithMany(company => company.Projects)
                .HasForeignKey(project => project.CompanyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(project => project.Customer)
                .WithMany(customer => customer.Projects)
                .HasForeignKey(project => project.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<TaskItem>(entity =>
        {
            entity.ToTable("Tasks");
            entity.HasKey(task => task.Id);
            entity.Property(task => task.Title).IsRequired().HasMaxLength(200);
            entity.Property(task => task.Description).HasMaxLength(2000);
            entity.Property(task => task.RelatedToType).IsRequired().HasMaxLength(50);
            entity.Property(task => task.RelatedToId).IsRequired().HasMaxLength(100);
            entity.Property(task => task.AssignedTo).IsRequired().HasMaxLength(150);
            entity.Property(task => task.Status).IsRequired().HasMaxLength(50);
            entity.Property(task => task.CreatedBy).HasMaxLength(150);
            entity.Property(task => task.IsDeleted).HasDefaultValue(false);

            entity.HasOne(task => task.Company)
                .WithMany(company => company.Tasks)
                .HasForeignKey(task => task.CompanyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(task => task.Project)
                .WithMany(project => project.LinkedTasks)
                .HasForeignKey(task => task.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(task => task.Customer)
                .WithMany(customer => customer.Tasks)
                .HasForeignKey(task => task.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Ticket>(entity =>
        {
            entity.ToTable("Tickets");
            entity.HasKey(ticket => ticket.Id);
            entity.Property(ticket => ticket.Subject).IsRequired().HasMaxLength(200);
            entity.Property(ticket => ticket.IssueType).HasMaxLength(100);
            entity.Property(ticket => ticket.Description).HasMaxLength(4000);
            entity.Property(ticket => ticket.Status).IsRequired().HasMaxLength(50);
            entity.Property(ticket => ticket.Priority).IsRequired().HasMaxLength(50);
            entity.Property(ticket => ticket.Assignee).IsRequired().HasMaxLength(150);
            entity.Property(ticket => ticket.CreatedBy).HasMaxLength(150);
            entity.Property(ticket => ticket.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(ticket => ticket.Status);
            entity.HasIndex(ticket => ticket.Priority);
            entity.HasIndex(ticket => ticket.Assignee);
            entity.HasIndex(ticket => ticket.UpdatedAt);

            entity.HasOne(ticket => ticket.Company)
                .WithMany(company => company.Tickets)
                .HasForeignKey(ticket => ticket.CompanyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(ticket => ticket.Customer)
                .WithMany(customer => customer.Tickets)
                .HasForeignKey(ticket => ticket.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Activity>(entity =>
        {
            entity.ToTable("Activities");
            entity.HasKey(activity => activity.Id);
            entity.Property(activity => activity.Title).IsRequired().HasMaxLength(200);
            entity.Property(activity => activity.Type).IsRequired().HasMaxLength(50);
            entity.Property(activity => activity.Priority).IsRequired().HasMaxLength(50);
            entity.Property(activity => activity.Status).IsRequired().HasMaxLength(50);
            entity.Property(activity => activity.Description).HasMaxLength(2000);
            entity.Property(activity => activity.CreatedBy).HasMaxLength(150);
            entity.Property(activity => activity.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(activity => activity.DueDate);

            entity.HasOne(activity => activity.Company)
                .WithMany(company => company.Activities)
                .HasForeignKey(activity => activity.CompanyId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(activity => activity.Lead)
                .WithMany()
                .HasForeignKey(activity => activity.LeadId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(activity => activity.Project)
                .WithMany()
                .HasForeignKey(activity => activity.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(activity => activity.Task)
                .WithMany()
                .HasForeignKey(activity => activity.TaskId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(activity => activity.Customer)
                .WithMany()
                .HasForeignKey(activity => activity.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<LeadStage>(entity =>
        {
            entity.ToTable("LeadStages");
            entity.HasKey(stage => stage.Id);
            entity.Property(stage => stage.Name).IsRequired().HasMaxLength(100);
            entity.Property(stage => stage.IsDeleted).HasDefaultValue(false);
            entity.HasIndex(stage => new { stage.CompanyId, stage.Name })
                .IsUnique()
                .HasFilter("[IsDeleted] = 0");

            entity.HasOne(stage => stage.Company)
                .WithMany(company => company.LeadStages)
                .HasForeignKey(stage => stage.CompanyId);
        });

        modelBuilder.Entity<Lead>(entity =>
        {
            entity.ToTable("Leads");
            entity.HasKey(lead => lead.Id);
            entity.Property(lead => lead.CompanyName).IsRequired().HasMaxLength(150);
            entity.Property(lead => lead.Contact).HasMaxLength(150);
            entity.Property(lead => lead.Email).HasMaxLength(256);
            entity.Property(lead => lead.Phone).HasMaxLength(50);
            entity.Property(lead => lead.Industry).HasMaxLength(150);
            entity.Property(lead => lead.Source).IsRequired().HasMaxLength(50);
            entity.Property(lead => lead.Value).HasColumnType("decimal(18,2)");
            entity.Property(lead => lead.Notes).HasMaxLength(4000);
            entity.Property(lead => lead.ActivityJson).IsRequired();
            entity.Property(lead => lead.CreatedBy).HasMaxLength(150);
            entity.Property(lead => lead.IsDeleted).HasDefaultValue(false);

            entity.HasOne(lead => lead.Company)
                .WithMany(company => company.Leads)
                .HasForeignKey(lead => lead.CompanyId);

            entity.HasOne(lead => lead.Stage)
                .WithMany(stage => stage.Leads)
                .HasForeignKey(lead => lead.StageId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.ToTable("UserRoles");
            entity.HasKey(userRole => new { userRole.UserId, userRole.RoleId });

            entity.HasOne(userRole => userRole.User)
                .WithMany(user => user.UserRoles)
                .HasForeignKey(userRole => userRole.UserId);

            entity.HasOne(userRole => userRole.Role)
                .WithMany(role => role.UserRoles)
                .HasForeignKey(userRole => userRole.RoleId);
        });

        modelBuilder.Entity<UserCompany>(entity =>
        {
            entity.ToTable("UserCompanies");
            entity.HasKey(userCompany => new { userCompany.UserId, userCompany.CompanyId });

            entity.HasOne(userCompany => userCompany.User)
                .WithMany(user => user.UserCompanies)
                .HasForeignKey(userCompany => userCompany.UserId);

            entity.HasOne(userCompany => userCompany.Company)
                .WithMany(company => company.UserCompanies)
                .HasForeignKey(userCompany => userCompany.CompanyId);
        });

        modelBuilder.Entity<RolePermission>(entity =>
        {
            entity.ToTable("RolePermissions");
            entity.HasKey(permission => new { permission.RoleId, permission.Module });
            entity.Property(permission => permission.Module).HasMaxLength(100);

            entity.HasOne(permission => permission.Role)
                .WithMany(role => role.Permissions)
                .HasForeignKey(permission => permission.RoleId);
        });

        modelBuilder.Entity<WorkspaceSetting>(entity =>
        {
            entity.ToTable("WorkspaceSettings");
            entity.HasKey(setting => setting.Id);
            entity.Property(setting => setting.Name).IsRequired().HasMaxLength(150);
            entity.Property(setting => setting.Subtitle).HasMaxLength(250);
            entity.Property(setting => setting.Timezone).IsRequired().HasMaxLength(100);
            entity.Property(setting => setting.Language).IsRequired().HasMaxLength(10);
            entity.Property(setting => setting.Currency).IsRequired().HasMaxLength(10);
            entity.Property(setting => setting.DateFormat).IsRequired().HasMaxLength(20);
            entity.Property(setting => setting.Theme).IsRequired().HasMaxLength(20);
            entity.Property(setting => setting.LogoDataUrl).HasColumnType("nvarchar(max)");
        });

        ConfigureAuditColumns<AppUser>(modelBuilder);
        ConfigureAuditColumns<Company>(modelBuilder);
        ConfigureAuditColumns<Customer>(modelBuilder);
        ConfigureAuditColumns<Invoice>(modelBuilder);
        ConfigureAuditColumns<Project>(modelBuilder);
        ConfigureAuditColumns<TaskItem>(modelBuilder);
        ConfigureAuditColumns<Ticket>(modelBuilder);
        ConfigureAuditColumns<Activity>(modelBuilder);
        ConfigureAuditColumns<LeadStage>(modelBuilder);
        ConfigureAuditColumns<Lead>(modelBuilder);
        ConfigureAuditColumns<WorkspaceSetting>(modelBuilder);

        var adminRoleId = Guid.Parse("50ee6e17-df85-4acb-b86e-fa2fcd4ce641");
        var supportRoleId = Guid.Parse("c28956e5-4c37-4db4-b499-10a747424700");
        var developerRoleId = Guid.Parse("e67df0fb-929f-4c61-9b07-d7157b0e1bbb");
        var salesRoleId = Guid.Parse("f4c9b51c-ef51-4062-a50b-47d47667672f");

        modelBuilder.Entity<Role>().HasData(
            new Role { Id = adminRoleId, Name = "Admin", Description = "Full workspace access across every CRM module." },
            new Role { Id = supportRoleId, Name = "Support", Description = "Customer-facing access with limited destructive actions." },
            new Role { Id = developerRoleId, Name = "Developer", Description = "Delivery and implementation access across active workspaces." },
            new Role { Id = salesRoleId, Name = "Sales", Description = "Pipeline and customer growth access with limited operations controls." });

        modelBuilder.Entity<Company>().HasData(
            new Company
            {
                Id = Guid.Parse("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"),
                Name = "Implema BI AB",
                Description = "Support and success accounts",
                Accent = "bg-slate-900"
            },
            new Company
            {
                Id = Guid.Parse("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"),
                Name = "Spearhead Consulting AB",
                Description = "Payments and compliance workflows",
                Accent = "bg-emerald-600"
            },
            new Company
            {
                Id = Guid.Parse("49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c"),
                Name = "FocalPay Sweden AB",
                Description = "Project delivery accounts",
                Accent = "bg-sky-600"
            },
            new Company
            {
                Id = Guid.Parse("7f308ec9-5fe6-462c-b529-e0d1bcf2673a"),
                Name = "Core Change AB",
                Description = "Core internal and enterprise customers",
                Accent = "bg-amber-500"
            });

        modelBuilder.Entity<Customer>().HasData(
            new Customer
            {
                Id = Guid.Parse("4f24224d-fd86-4c0a-a7e9-9362c1d14990"),
                CompanyId = Guid.Parse("2737f336-6605-4ca3-91d7-02d4a5c6a8b3"),
                Name = "Northwind Labs",
                Contact = "Emma Carter",
                Phone = "+46 70 112 2201",
                Email = "emma@northwindlabs.com",
                TechnicalContactPerson = string.Empty,
                TechnicalContactEmail = string.Empty,
                TechnicalContactPhoneNumber = string.Empty,
                Status = "Active",
                Industry = "Healthcare",
                Value = 26000m,
                JoinedAt = new DateTime(2025, 11, 10),
                AddressLine1 = string.Empty,
                AddressLine2 = string.Empty,
                City = string.Empty,
                State = string.Empty,
                PostalCode = string.Empty,
                Country = "Sweden",
                BillingContact = "Emma Carter",
                BillingEmail = "emma@northwindlabs.com",
                InstallationAddress = string.Empty,
                BillingAddress = string.Empty,
                InvoiceEmail = "emma@northwindlabs.com",
                LicenseAgreement = "No",
                SmsCostInclOre = 0m,
                PremiumSmsProfitPercent = 0m,
                CleancashPeriod = "Yearly",
                CleancashStartDate = null,
                MoblinkGuid = "00000000-0000-0000-0000-000000000000",
                VatNumber = string.Empty,
                PaymentTerms = "30 days",
                SmsNumber = "+46 70 112 2201",
                SmsOptIn = false,
                SmsEnabled = false,
                PortalAccess = true,
                PreferredLanguage = "English",
                Timezone = "Europe/Stockholm",
                InternalNotes = string.Empty,
                CreatedBy = "Admin",
                IsDeleted = false,
                DeletedAt = null,
                CreatedAt = new DateTime(2026, 4, 22, 10, 0, 0),
                UpdatedAt = new DateTime(2026, 4, 22, 10, 0, 0)
            },
            new Customer
            {
                Id = Guid.Parse("8bc7d2c7-5860-4f6e-a684-67a4441e0638"),
                CompanyId = Guid.Parse("20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8"),
                Name = "Bright Ledger",
                Contact = "Noah Dean",
                Phone = "+46 70 112 2202",
                Email = "noah@brightledger.io",
                TechnicalContactPerson = string.Empty,
                TechnicalContactEmail = string.Empty,
                TechnicalContactPhoneNumber = string.Empty,
                Status = "Onboarding",
                Industry = "Fintech",
                Value = 18000m,
                JoinedAt = new DateTime(2026, 1, 14),
                AddressLine1 = string.Empty,
                AddressLine2 = string.Empty,
                City = string.Empty,
                State = string.Empty,
                PostalCode = string.Empty,
                Country = "Sweden",
                BillingContact = "Noah Dean",
                BillingEmail = "noah@brightledger.io",
                InstallationAddress = string.Empty,
                BillingAddress = string.Empty,
                InvoiceEmail = "noah@brightledger.io",
                LicenseAgreement = "No",
                SmsCostInclOre = 0m,
                PremiumSmsProfitPercent = 0m,
                CleancashPeriod = "Yearly",
                CleancashStartDate = null,
                MoblinkGuid = "00000000-0000-0000-0000-000000000000",
                VatNumber = string.Empty,
                PaymentTerms = "30 days",
                SmsNumber = "+46 70 112 2202",
                SmsOptIn = false,
                SmsEnabled = false,
                PortalAccess = true,
                PreferredLanguage = "English",
                Timezone = "Europe/Stockholm",
                InternalNotes = string.Empty,
                CreatedBy = "Admin",
                IsDeleted = false,
                DeletedAt = null,
                CreatedAt = new DateTime(2026, 4, 22, 10, 0, 0),
                UpdatedAt = new DateTime(2026, 4, 22, 10, 0, 0)
            });

        modelBuilder.Entity<Invoice>().HasData(
            InvoiceSeed(
                "71fb3cb7-c32b-4177-a052-a8860aa47108",
                "inv-3001",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                8400m,
                new DateTime(2026, 4, 1),
                25,
                "Paid",
                new DateTime(2026, 4, 21),
                "generated-client-side",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)),
            InvoiceSeed(
                "3d9775ad-20d2-4452-85b1-85da7874f1f3",
                "inv-3002",
                "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                5400m,
                new DateTime(2026, 4, 4),
                12,
                "Pending",
                new DateTime(2026, 4, 16),
                "generated-client-side",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)));

        modelBuilder.Entity<InvoiceLineItem>().HasData(
            InvoiceLineItemSeed("1fcc6eae-3d14-4ea1-aa3d-bb9344fab7dd", "71fb3cb7-c32b-4177-a052-a8860aa47108", "POS Subscription", 1, 5000m, 5000m),
            InvoiceLineItemSeed("bb0241e6-41af-4df0-af45-6ceb1f31e1d5", "71fb3cb7-c32b-4177-a052-a8860aa47108", "Support", 1, 3400m, 3400m),
            InvoiceLineItemSeed("3f0b74d8-b25d-47ff-ab36-fa70f74ba0c7", "3d9775ad-20d2-4452-85b1-85da7874f1f3", "POS Subscription", 1, 4200m, 4200m),
            InvoiceLineItemSeed("4f6eb56c-a264-4927-b93a-0b210fdc5ef8", "3d9775ad-20d2-4452-85b1-85da7874f1f3", "Support", 1, 1200m, 1200m));

        modelBuilder.Entity<Project>().HasData(
            ProjectSeed(
                "dbb17d68-48ea-4703-9153-a36029f49c5c",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                "Customer health cockpit",
                "Build a shared customer health workspace with reporting, SLA views, and onboarding signals.",
                72,
                "Sana Khan",
                "In Progress",
                new DateTime(2026, 3, 18),
                new DateTime(2026, 5, 10),
                "Healthy",
                "[\"usr-1\"]",
                "[{\"Id\":\"pt-1\",\"Name\":\"Finalize SLA widget\",\"Status\":\"Done\",\"AssignedUserId\":\"usr-1\"},{\"Id\":\"pt-2\",\"Name\":\"Review onboarding metrics\",\"Status\":\"In Progress\",\"AssignedUserId\":\"usr-1\"}]",
                "[\"tic-1042\"]",
                "[{\"Id\":\"pa-1\",\"Action\":\"Project created\",\"CreatedAt\":\"2026-03-18T09:00:00\"},{\"Id\":\"pa-2\",\"Action\":\"Task updated: Review onboarding metrics\",\"CreatedAt\":\"2026-04-09T11:30:00\"}]",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)),
            ProjectSeed(
                "1a8d7212-d434-4c33-b469-b49e979f4581",
                "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                "VAT automation rollout",
                "Launch billing automation and validation rules for the finance team.",
                44,
                "Ali Raza",
                "Planning",
                new DateTime(2026, 4, 8),
                new DateTime(2026, 5, 22),
                "Watch",
                "[\"usr-2\"]",
                "[{\"Id\":\"pt-3\",\"Name\":\"Map VAT edge cases\",\"Status\":\"Todo\",\"AssignedUserId\":\"usr-2\"},{\"Id\":\"pt-4\",\"Name\":\"Prepare rollout checklist\",\"Status\":\"In Progress\",\"AssignedUserId\":\"usr-2\"}]",
                "[\"tic-1043\"]",
                "[{\"Id\":\"pa-4\",\"Action\":\"Project created\",\"CreatedAt\":\"2026-04-08T10:00:00\"},{\"Id\":\"pa-5\",\"Action\":\"Task updated: Prepare rollout checklist\",\"CreatedAt\":\"2026-04-10T12:20:00\"}]",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)));

        modelBuilder.Entity<TaskItem>().HasData(
            TaskSeed(
                "693efc66-6d88-4937-98fb-e40b0484ec3d",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "dbb17d68-48ea-4703-9153-a36029f49c5c",
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                "Review Q2 onboarding journey",
                "Validate onboarding milestones and prepare next-quarter follow-up notes.",
                "Customer",
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                "Sana Khan",
                "In Progress",
                new DateTime(2026, 4, 12),
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)),
            TaskSeed(
                "f27fcb3f-7f18-4389-850c-989662dc0d8f",
                "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8",
                "1a8d7212-d434-4c33-b469-b49e979f4581",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                "Confirm VAT mapping with finance",
                "Review automation edge cases with the finance team before rollout.",
                "Customer",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                "Ali Raza",
                "Done",
                new DateTime(2026, 4, 8),
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)));

        modelBuilder.Entity<Ticket>().HasData(
            TicketSeed(
                "4f1342ff-7a19-4933-adfb-49b07b227f58",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                "Upgrade SLA workflow",
                "General Support",
                "Customer needs help validating the updated SLA workflow.",
                "In Progress",
                "High",
                "Sana Khan",
                "Admin",
                new DateTime(2026, 4, 9, 12, 0, 0)),
            TicketSeed(
                "af8d7e0f-4a7e-456c-8977-099b177f3ec8",
                "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                "Payment sync timeout",
                "Integration",
                "Investigate payment sync timeout during the finance rollout.",
                "Open",
                "Critical",
                "Ali Raza",
                "Admin",
                new DateTime(2026, 4, 10, 8, 20, 0)));

        modelBuilder.Entity<Activity>().HasData(
            ActivitySeed(
                "ee5bdc71-ff75-44bd-bc7d-07ee7c5d20eb",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                null,
                "dbb17d68-48ea-4703-9153-a36029f49c5c",
                null,
                "4f24224d-fd86-4c0a-a7e9-9362c1d14990",
                "Customer health review",
                "Meeting",
                "High",
                "Not Started",
                new DateTime(2026, 4, 14),
                "Review onboarding health signals and next-step ownership.",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)),
            ActivitySeed(
                "7593c413-6384-4359-80f2-c59d0f8c235a",
                "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8",
                null,
                "1a8d7212-d434-4c33-b469-b49e979f4581",
                "f27fcb3f-7f18-4389-850c-989662dc0d8f",
                "8bc7d2c7-5860-4f6e-a684-67a4441e0638",
                "VAT rollout workshop",
                "Call",
                "Medium",
                "In Progress",
                new DateTime(2026, 4, 15),
                "Align on billing validation checklist before rollout.",
                "Admin",
                new DateTime(2026, 4, 22, 10, 0, 0)));

        modelBuilder.Entity<LeadStage>().HasData(
            LeadStageSeed("4c64c77d-a5d5-4083-b53e-d2e541fbf512", "2737f336-6605-4ca3-91d7-02d4a5c6a8b3", "Identify", 1),
            LeadStageSeed("f79b7e64-e04a-4694-ba1c-6430d64e1c3b", "2737f336-6605-4ca3-91d7-02d4a5c6a8b3", "Negotiate", 2),
            LeadStageSeed("3c949f7e-e157-48fa-a9d5-f7f2a4ea4dc6", "2737f336-6605-4ca3-91d7-02d4a5c6a8b3", "Won", 3),
            LeadStageSeed("7c60ae3c-c6cb-4083-8af3-77f5cdb8f664", "2737f336-6605-4ca3-91d7-02d4a5c6a8b3", "Lost", 4),
            LeadStageSeed("62c8c8d4-b58d-43fe-a35d-0140e665f3d7", "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8", "Identify", 1),
            LeadStageSeed("da91ca4b-b13a-44cf-bddd-bfe510c3dd0a", "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8", "Negotiate", 2),
            LeadStageSeed("2e08f2ee-0f22-4408-bf81-024f3e6f53df", "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8", "Won", 3),
            LeadStageSeed("8508f169-03d8-4822-9d6e-07cae6d62094", "20972db1-b5a3-42c5-b4d6-45cb1f8ab7a8", "Lost", 4),
            LeadStageSeed("ce4fbd4d-f2ca-455b-9aa2-94a390307302", "49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c", "Identify", 1),
            LeadStageSeed("b9c7264b-9e6b-4b2f-8e64-9181c0887d27", "49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c", "Negotiate", 2),
            LeadStageSeed("a4e42717-e708-45f0-b1c5-f76d60f4bf56", "49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c", "Won", 3),
            LeadStageSeed("bf44ee6d-7e89-4c3d-b682-dfd0a3d80cff", "49796d5e-1a13-4fa8-9d1d-a8a9a2d2370c", "Lost", 4),
            LeadStageSeed("b326d179-6df3-4b8a-8860-e56779d1d9a4", "7f308ec9-5fe6-462c-b529-e0d1bcf2673a", "Identify", 1),
            LeadStageSeed("fa45af26-86a6-4b87-9127-e3bd1f7e3ae5", "7f308ec9-5fe6-462c-b529-e0d1bcf2673a", "Negotiate", 2),
            LeadStageSeed("e4f8837d-e2ca-4400-a3b3-dcc8f0850e35", "7f308ec9-5fe6-462c-b529-e0d1bcf2673a", "Won", 3),
            LeadStageSeed("14884fdd-8f53-432e-ab6b-88f73954c820", "7f308ec9-5fe6-462c-b529-e0d1bcf2673a", "Lost", 4));

        modelBuilder.Entity<Lead>().HasData(
            LeadSeed(
                "8b0ef056-f33e-4bd8-9f0c-a49747af1f80",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "4c64c77d-a5d5-4083-b53e-d2e541fbf512",
                "Polar Metrics",
                "Ida Berg",
                "ida@polarmetrics.se",
                "+46 70 112 2211",
                "Analytics",
                "Website",
                68000m,
                "Inbound demo request focused on customer health reporting and SLA visibility.",
                "[{\"Id\":\"lead-1-a2\",\"Action\":\"Discovery call scheduled\",\"CreatedAt\":\"2026-04-12T13:45:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-1-a1\",\"Action\":\"Lead created from website inquiry\",\"CreatedAt\":\"2026-04-11T09:10:00\",\"CreatedBy\":\"Admin\"}]",
                "Admin",
                new DateTime(2026, 4, 12, 13, 45, 0)),
            LeadSeed(
                "4cd6d083-2c1b-4257-8763-8d84f2c02060",
                "2737f336-6605-4ca3-91d7-02d4a5c6a8b3",
                "f79b7e64-e04a-4694-ba1c-6430d64e1c3b",
                "Harbor Clinical",
                "Amina Yusuf",
                "amina@harborclinical.se",
                "+46 70 112 2215",
                "Healthcare",
                "Referral",
                134000m,
                "Ready for onboarding once legal signs the final purchase order.",
                "[{\"Id\":\"lead-5-a2\",\"Action\":\"Customer conversion pending\",\"CreatedAt\":\"2026-04-12T17:00:00\",\"CreatedBy\":\"Admin\"},{\"Id\":\"lead-5-a1\",\"Action\":\"Lead moved into negotiation\",\"CreatedAt\":\"2026-04-10T16:10:00\",\"CreatedBy\":\"Admin\"}]",
                "Admin",
                new DateTime(2026, 4, 12, 17, 0, 0)));

        modelBuilder.Entity<RolePermission>().HasData(
            Permission(adminRoleId, "Dashboard", true, true, true, true),
            Permission(adminRoleId, "Companies", true, true, true, true),
            Permission(adminRoleId, "Customers", true, true, true, true),
            Permission(adminRoleId, "Tickets", true, true, true, true),
            Permission(adminRoleId, "Invoices", true, true, true, true),
            Permission(adminRoleId, "Projects", true, true, true, true),
            Permission(adminRoleId, "Tasks", true, true, true, true),
            Permission(adminRoleId, "Users", true, true, true, true),
            Permission(adminRoleId, "Reports", true, true, true, true),
            Permission(supportRoleId, "Dashboard", true, false, false, false),
            Permission(supportRoleId, "Companies", true, false, false, false),
            Permission(supportRoleId, "Customers", true, true, true, false),
            Permission(supportRoleId, "Tickets", true, true, true, false),
            Permission(supportRoleId, "Invoices", true, false, false, false),
            Permission(supportRoleId, "Projects", true, false, false, false),
            Permission(supportRoleId, "Tasks", true, true, true, false),
            Permission(supportRoleId, "Users", true, false, false, false),
            Permission(supportRoleId, "Reports", true, false, false, false),
            Permission(developerRoleId, "Dashboard", true, false, false, false),
            Permission(developerRoleId, "Companies", true, false, false, false),
            Permission(developerRoleId, "Customers", true, false, false, false),
            Permission(developerRoleId, "Tickets", true, true, true, false),
            Permission(developerRoleId, "Invoices", true, false, false, false),
            Permission(developerRoleId, "Projects", true, true, true, false),
            Permission(developerRoleId, "Tasks", true, true, true, false),
            Permission(developerRoleId, "Users", false, false, false, false),
            Permission(developerRoleId, "Reports", true, false, false, false),
            Permission(salesRoleId, "Dashboard", true, false, false, false),
            Permission(salesRoleId, "Companies", true, true, true, false),
            Permission(salesRoleId, "Customers", true, true, true, false),
            Permission(salesRoleId, "Tickets", true, false, false, false),
            Permission(salesRoleId, "Invoices", true, true, false, false),
            Permission(salesRoleId, "Projects", true, false, false, false),
            Permission(salesRoleId, "Tasks", true, false, false, false),
            Permission(salesRoleId, "Users", false, false, false, false),
            Permission(salesRoleId, "Reports", true, false, false, false));

        modelBuilder.Entity<WorkspaceSetting>().HasData(
            new WorkspaceSetting
            {
                Id = Guid.Parse("8b11c4ce-4b87-4f8b-aa8b-6f72671bc5ab"),
                Name = "CoreChange CRM",
                Subtitle = "Premium company workspace",
                Timezone = "Europe/Stockholm",
                Language = "en",
                Currency = "SEK",
                DateFormat = "DD/MM/YYYY",
                Theme = "dark",
                LogoDataUrl = null,
                CreatedAt = new DateTime(2026, 4, 24, 0, 0, 0, DateTimeKind.Utc),
                UpdatedAt = new DateTime(2026, 4, 24, 0, 0, 0, DateTimeKind.Utc)
            });
    }

    private static RolePermission Permission(Guid roleId, string module, bool view, bool create, bool edit, bool delete)
        => new()
        {
            RoleId = roleId,
            Module = module,
            View = view,
            Create = create,
            Edit = edit,
            Delete = delete
        };

    private static void ConfigureAuditColumns<TEntity>(ModelBuilder modelBuilder)
        where TEntity : class
    {
        var entity = modelBuilder.Entity<TEntity>();
        var properties = typeof(TEntity).GetProperties().Select(property => property.Name).ToHashSet();

        if (properties.Contains("CreatedBy"))
        {
            entity.Property("CreatedBy").HasColumnOrder(900);
        }

        if (properties.Contains("CreatedAt"))
        {
            entity.Property("CreatedAt").HasColumnOrder(901);
        }

        if (properties.Contains("UpdatedAt"))
        {
            entity.Property("UpdatedAt").HasColumnOrder(902);
        }

        if (properties.Contains("DeletedAt"))
        {
            entity.Property("DeletedAt").HasColumnOrder(903);
        }

        if (properties.Contains("IsDeleted"))
        {
            entity.Property("IsDeleted").HasColumnOrder(904);
        }
    }

    private static Invoice InvoiceSeed(
        string id,
        string invoiceNumber,
        string companyId,
        string customerId,
        decimal amount,
        DateTime invoiceDate,
        int vatRate,
        string status,
        DateTime dueDate,
        string pdfUrl,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            InvoiceNumber = invoiceNumber,
            CompanyId = Guid.Parse(companyId),
            CustomerId = Guid.Parse(customerId),
            Amount = amount,
            InvoiceDate = invoiceDate,
            VatRate = vatRate,
            Status = status,
            DueDate = dueDate,
            PdfUrl = pdfUrl,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };

    private static InvoiceLineItem InvoiceLineItemSeed(
        string id,
        string invoiceId,
        string label,
        int quantity,
        decimal price,
        decimal total)
        => new()
        {
            Id = Guid.Parse(id),
            InvoiceId = Guid.Parse(invoiceId),
            Label = label,
            Quantity = quantity,
            Price = price,
            Total = total
        };

    private static LeadStage LeadStageSeed(string id, string companyId, string name, int order)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            Name = name,
            Order = order,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = new DateTime(2026, 4, 22, 10, 0, 0),
            UpdatedAt = new DateTime(2026, 4, 22, 10, 0, 0)
        };

    private static Project ProjectSeed(
        string id,
        string companyId,
        string customerId,
        string name,
        string description,
        int progress,
        string owner,
        string status,
        DateTime startDate,
        DateTime dueDate,
        string health,
        string userIdsJson,
        string tasksJson,
        string ticketIdsJson,
        string activityJson,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            CustomerId = Guid.Parse(customerId),
            Name = name,
            Description = description,
            Progress = progress,
            Owner = owner,
            Status = status,
            StartDate = startDate,
            DueDate = dueDate,
            Health = health,
            UserIdsJson = userIdsJson,
            TasksJson = tasksJson,
            TicketIdsJson = ticketIdsJson,
            ActivityJson = activityJson,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };

    private static TaskItem TaskSeed(
        string id,
        string companyId,
        string projectId,
        string customerId,
        string title,
        string description,
        string relatedToType,
        string relatedToId,
        string assignedTo,
        string status,
        DateTime? dueDate,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            ProjectId = Guid.Parse(projectId),
            CustomerId = Guid.Parse(customerId),
            Title = title,
            Description = description,
            RelatedToType = relatedToType,
            RelatedToId = relatedToId,
            AssignedTo = assignedTo,
            Status = status,
            DueDate = dueDate,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };

    private static Activity ActivitySeed(
        string id,
        string companyId,
        string? leadId,
        string? projectId,
        string? taskId,
        string? customerId,
        string title,
        string type,
        string priority,
        string status,
        DateTime dueDate,
        string description,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            LeadId = string.IsNullOrWhiteSpace(leadId) ? null : Guid.Parse(leadId),
            ProjectId = string.IsNullOrWhiteSpace(projectId) ? null : Guid.Parse(projectId),
            TaskId = string.IsNullOrWhiteSpace(taskId) ? null : Guid.Parse(taskId),
            CustomerId = string.IsNullOrWhiteSpace(customerId) ? null : Guid.Parse(customerId),
            Title = title,
            Type = type,
            Priority = priority,
            Status = status,
            DueDate = dueDate.Date,
            Description = description,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };

    private static Ticket TicketSeed(
        string id,
        string companyId,
        string customerId,
        string subject,
        string issueType,
        string description,
        string status,
        string priority,
        string assignee,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            CustomerId = Guid.Parse(customerId),
            Subject = subject,
            IssueType = issueType,
            Description = description,
            Status = status,
            Priority = priority,
            Assignee = assignee,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };

    private static Lead LeadSeed(
        string id,
        string companyId,
        string stageId,
        string companyName,
        string contact,
        string email,
        string phone,
        string industry,
        string source,
        decimal value,
        string notes,
        string activityJson,
        string createdBy,
        DateTime timestamp)
        => new()
        {
            Id = Guid.Parse(id),
            CompanyId = Guid.Parse(companyId),
            StageId = Guid.Parse(stageId),
            CompanyName = companyName,
            Contact = contact,
            Email = email,
            Phone = phone,
            Industry = industry,
            Source = source,
            Value = value,
            Notes = notes,
            ActivityJson = activityJson,
            CreatedBy = createdBy,
            IsDeleted = false,
            DeletedAt = null,
            CreatedAt = timestamp,
            UpdatedAt = timestamp
        };
}

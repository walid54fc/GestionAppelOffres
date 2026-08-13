using GestionAppelOffre.Models;
using GestionAppelOffre.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<EmailService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<PdfService>();
builder.Services.AddScoped<PrixReferenceService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddControllers();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddOpenApi();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.EnsureCreated();

    db.Database.ExecuteSqlRaw(@"
        IF COL_LENGTH('AppelOffre', 'PrixReference') IS NULL
            ALTER TABLE [AppelOffre] ADD [PrixReference] decimal(18, 2) NULL;
        IF COL_LENGTH('AppelOffre', 'OffreGagnanteId') IS NULL
            ALTER TABLE [AppelOffre] ADD [OffreGagnanteId] int NULL;
        IF OBJECT_ID('FK_AppelOffre_OffreGagnante') IS NULL
            ALTER TABLE [AppelOffre] ADD CONSTRAINT [FK_AppelOffre_OffreGagnante]
                FOREIGN KEY ([OffreGagnanteId]) REFERENCES [Offre]([Id]);
    ");

    if (!db.Users.Any())
    {
        var soum = new Soumissionnaire
        {
            Nom = "Entreprise Soumissionnaire",
            Email = "soumissionnaire@gao.com",
            Telephone = "0600000000"
        };
        db.Soumissionnaires.Add(soum);
        db.SaveChanges();

        db.Users.Add(new User
        {
            Username = "admin",
            Email = "admin@gao.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
            Role = "Administrateur",
            IsActive = true
        });
        db.Users.Add(new User
        {
            Username = "gestionnaire",
            Email = "gestionnaire@gao.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("gest123"),
            Role = "Gestionnaire",
            IsActive = true
        });
        db.Users.Add(new User
        {
            Username = "soumissionnaire",
            Email = "soumissionnaire@gao.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("soum123"),
            Role = "Soumissionnaire",
            IsActive = true,
            SoumissionnaireId = soum.Id
        });
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowReact");
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

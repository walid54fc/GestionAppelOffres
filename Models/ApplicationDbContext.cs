using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Models;

public partial class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<ActeEngagement> ActeEngagements { get; set; }
    public virtual DbSet<AppelOffre> AppelOffres { get; set; }
    public virtual DbSet<Article> Articles { get; set; }
    public virtual DbSet<Offre> Offres { get; set; }
    public virtual DbSet<Prix> Prixes { get; set; }
    public virtual DbSet<Soumissionnaire> Soumissionnaires { get; set; }
    public virtual DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ActeEngagement>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__ActeEnga__3214EC0752797BBF");
            entity.ToTable("ActeEngagement");
            entity.HasIndex(e => e.OffreId, "UQ__ActeEnga__540A1313F09AEAB0").IsUnique();
            entity.Property(e => e.Ecart).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.MontantHt).HasColumnType("decimal(18, 2)").HasColumnName("MontantHT");
            entity.Property(e => e.MontantTtc).HasColumnType("decimal(18, 2)").HasColumnName("MontantTTC");
            entity.Property(e => e.Statut).HasMaxLength(30);
            entity.Property(e => e.Tva).HasColumnType("decimal(18, 2)").HasColumnName("TVA");
            entity.HasOne(d => d.Offre).WithOne(p => p.ActeEngagement)
                .HasForeignKey<ActeEngagement>(d => d.OffreId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_ActeEngagement_Offre");
        });

        modelBuilder.Entity<AppelOffre>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__AppelOff__3214EC0788B16BF8");
            entity.ToTable("AppelOffre");
            entity.HasIndex(e => e.Numero, "UQ__AppelOff__7E532BC6C9152F1C").IsUnique();
            entity.Property(e => e.EstimationTtc).HasColumnType("decimal(18, 2)").HasColumnName("EstimationTTC");
            entity.Property(e => e.Numero).HasMaxLength(50);
            entity.Property(e => e.Reference).HasMaxLength(100);
            entity.Property(e => e.Statut).HasMaxLength(30);
            entity.Property(e => e.Titre).HasMaxLength(200);
            entity.Property(e => e.TypeMarche).HasMaxLength(100);
            entity.Property(e => e.PrixReference).HasColumnType("decimal(18, 2)");
            entity.HasOne(d => d.OffreGagnante).WithMany()
                .HasForeignKey(d => d.OffreGagnanteId)
                .OnDelete(DeleteBehavior.Restrict)
                .HasConstraintName("FK_AppelOffre_OffreGagnante");
        });

        modelBuilder.Entity<Article>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Article__3214EC071A2A6A8B");
            entity.ToTable("Article");
            entity.Property(e => e.Designation).HasMaxLength(255);
            entity.Property(e => e.Quantite).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.Unite).HasMaxLength(50);
            entity.HasOne(d => d.AppelOffre).WithMany(p => p.Articles)
                .HasForeignKey(d => d.AppelOffreId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Article_AppelOffre");
        });

        modelBuilder.Entity<Offre>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Offre__3214EC07D230901D");
            entity.ToTable("Offre");
            entity.Property(e => e.EtatAdmin).HasMaxLength(30);
            entity.Property(e => e.Statut).HasMaxLength(30);
            entity.HasOne(d => d.AppelOffre).WithMany(p => p.Offres)
                .HasForeignKey(d => d.AppelOffreId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Offre_AppelOffre");
            entity.HasOne(d => d.Soumissionnaire).WithMany(p => p.Offres)
                .HasForeignKey(d => d.SoumissionnaireId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Offre_Soumissionnaire");
        });

        modelBuilder.Entity<Prix>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Prix__3214EC072B3EB067");
            entity.ToTable("Prix");
            entity.HasIndex(e => new { e.OffreId, e.ArticleId }, "UQ_Prix").IsUnique();
            entity.Property(e => e.MontantTtc).HasColumnType("decimal(18, 2)").HasColumnName("MontantTTC");
            entity.Property(e => e.PrixUnitaire).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.TotalHt).HasColumnType("decimal(18, 2)").HasColumnName("TotalHT");
            entity.Property(e => e.Tva).HasColumnType("decimal(18, 2)").HasColumnName("TVA");
            entity.HasOne(d => d.Article).WithMany(p => p.Prixes)
                .HasForeignKey(d => d.ArticleId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Prix_Article");
            entity.HasOne(d => d.Offre).WithMany(p => p.Prixes)
                .HasForeignKey(d => d.OffreId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Prix_Offre");
        });

        modelBuilder.Entity<Soumissionnaire>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Soumissi__3214EC0790427F68");
            entity.ToTable("Soumissionnaire");
            entity.HasIndex(e => e.Email, "UQ__Soumissi__A9D10534E7D4833E").IsUnique();
            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.Nom).HasMaxLength(200);
            entity.Property(e => e.Telephone).HasMaxLength(30);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PK__Users__3214EC07A3B55666");
            entity.HasIndex(e => e.Username, "UQ__Users__536C85E4A9B4B418").IsUnique();
            entity.Property(e => e.IsActive).HasDefaultValue(true);
            entity.Property(e => e.PasswordHash).HasMaxLength(255);
            entity.Property(e => e.Role).HasMaxLength(30);
            entity.Property(e => e.Username).HasMaxLength(100);
            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.PasswordResetToken).HasMaxLength(255);

            entity.HasOne(d => d.Soumissionnaire).WithMany()
                .HasForeignKey(d => d.SoumissionnaireId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}

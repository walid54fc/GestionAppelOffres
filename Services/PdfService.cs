using GestionAppelOffre.Models;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace GestionAppelOffre.Services;

public class PdfService
{
    private readonly ApplicationDbContext _context;

    public PdfService(ApplicationDbContext context)
    {
        _context = context;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public byte[] GenerateActeEngagementPdf(int acteId)
    {
        var acte = _context.ActeEngagements
            .Include(a => a.Offre).ThenInclude(o => o.AppelOffre)
            .Include(a => a.Offre).ThenInclude(o => o.Soumissionnaire)
            .Include(a => a.Offre).ThenInclude(o => o.Prixes).ThenInclude(p => p.Article)
            .FirstOrDefault(a => a.Id == acteId);

        if (acte == null)
            throw new InvalidOperationException("Acte d'engagement non trouvé.");

        var offre = acte.Offre;
        var ao = offre.AppelOffre;
        var soum = offre.Soumissionnaire;
        var prixes = offre.Prixes.ToList();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.MarginHorizontal(40);
                page.MarginVertical(30);

                page.Header().Column(col =>
                {
                    col.Item().AlignCenter().Text("ACTE D'ENGAGEMENT")
                        .FontSize(20).Bold().FontColor("#1e3a5f");

                    col.Item().AlignCenter().Text($"N° {ao.Numero} / {ao.Reference}")
                        .FontSize(12).FontColor("#64748b");

                    col.Item().PaddingTop(10).LineHorizontal(2).LineColor("#2563eb");
                });

                page.Content().Column(col =>
                {
                    col.Item().PaddingTop(15).Text("I. OBJET DU MARCHE").Bold().FontSize(12).FontColor("#1e3a5f");
                    col.Item().PaddingTop(5).Text($"L'acte d'engagement porte sur : {ao.Titre}").FontSize(10);
                    if (!string.IsNullOrEmpty(ao.Objet))
                        col.Item().PaddingTop(3).Text($"Objet : {ao.Objet}").FontSize(10);

                    col.Item().PaddingTop(5).Row(row =>
                    {
                        row.RelativeItem().Text($"Type de marché : {ao.TypeMarche ?? "—"}").FontSize(10);
                        row.RelativeItem().AlignRight().Text($"Statut : {acte.Statut}").FontSize(10).Bold();
                    });

                    col.Item().PaddingTop(15).Text("II. INFORMATIONS SUR L'APPEL D'OFFRES").Bold().FontSize(12).FontColor("#1e3a5f");
                    col.Item().PaddingTop(5).Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.RelativeColumn();
                            cols.RelativeColumn();
                        });
                        table.Cell().Text("Numéro :").Bold().FontSize(10);
                        table.Cell().Text(ao.Numero).FontSize(10);
                        table.Cell().Text("Référence :").Bold().FontSize(10);
                        table.Cell().Text(ao.Reference).FontSize(10);
                        table.Cell().Text("Date de publication :").Bold().FontSize(10);
                        table.Cell().Text(ao.DatePublication.ToString("dd/MM/yyyy")).FontSize(10);
                        table.Cell().Text("Date limite de dépôt :").Bold().FontSize(10);
                        table.Cell().Text(ao.DateLimite.ToString("dd/MM/yyyy")).FontSize(10);
                        table.Cell().Text("Estimation TTC :").Bold().FontSize(10);
                        table.Cell().Text($"{ao.EstimationTtc:N2} MAD").FontSize(10);
                    });

                    col.Item().PaddingTop(15).Text("III. SOUMISSIONNAIRE RETENU").Bold().FontSize(12).FontColor("#1e3a5f");
                    col.Item().PaddingTop(5).Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.RelativeColumn();
                            cols.RelativeColumn();
                        });
                        table.Cell().Text("Dénomination :").Bold().FontSize(10);
                        table.Cell().Text(soum.Nom).FontSize(10);
                        table.Cell().Text("Email :").Bold().FontSize(10);
                        table.Cell().Text(soum.Email).FontSize(10);
                        table.Cell().Text("Téléphone :").Bold().FontSize(10);
                        table.Cell().Text(soum.Telephone).FontSize(10);
                        table.Cell().Text("Date de soumission :").Bold().FontSize(10);
                        table.Cell().Text(offre.DateSoumission.ToString("dd/MM/yyyy")).FontSize(10);
                    });

                    col.Item().PaddingTop(15).Text("IV. DETAIL DES PRIX").Bold().FontSize(12).FontColor("#1e3a5f");
                    col.Item().PaddingTop(5).Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.RelativeColumn();
                            cols.ConstantColumn(60);
                            cols.ConstantColumn(50);
                            cols.ConstantColumn(80);
                            cols.ConstantColumn(70);
                            cols.ConstantColumn(60);
                            cols.ConstantColumn(85);
                        });

                        table.Header(header =>
                        {
                            header.Cell().Background("#1e3a5f").Padding(6).Text("Désignation").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignCenter().Text("Qté").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignCenter().Text("Unité").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignRight().Text("Prix U. (MAD)").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignRight().Text("Total HT").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignCenter().Text("TVA %").FontColor("#ffffff").Bold().FontSize(8);
                            header.Cell().Background("#1e3a5f").Padding(6).AlignRight().Text("Montant TTC").FontColor("#ffffff").Bold().FontSize(8);
                        });

                        var rowNumber = 0;
                        foreach (var p in prixes)
                        {
                            rowNumber++;
                            var bg = rowNumber % 2 == 0 ? "#f8fafc" : "#ffffff";

                            table.Cell().Background(bg).Padding(5).Text(p.Article.Designation).FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignCenter().Text($"{p.Article.Quantite:N2}").FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignCenter().Text(p.Article.Unite).FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignRight().Text($"{p.PrixUnitaire:N2}").FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignRight().Text($"{p.TotalHt:N2}").FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignCenter().Text($"{p.Tva:N1}%").FontSize(9);
                            table.Cell().Background(bg).Padding(5).AlignRight().Text($"{p.MontantTtc:N2}").FontSize(9);
                        }

                        table.Footer(footer =>
                        {
                            footer.Cell().ColumnSpan(5).Background("#e2e8f0").Padding(6).AlignRight().Text("TOTAL TTC :").Bold().FontSize(10);
                            footer.Cell().ColumnSpan(2).Background("#e2e8f0").Padding(6).AlignRight().Text($"{acte.MontantTtc:N2} MAD").Bold().FontSize(10).FontColor("#1e3a5f");
                        });
                    });

                    col.Item().PaddingTop(15).Text("V. COMPARAISON AVEC L'ESTIMATION").Bold().FontSize(12).FontColor("#1e3a5f");
                    col.Item().PaddingTop(5).Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.RelativeColumn();
                            cols.RelativeColumn();
                        });
                        table.Cell().Text("Estimation initiale (TTC) :").Bold().FontSize(10);
                        table.Cell().Text($"{ao.EstimationTtc:N2} MAD").FontSize(10);
                        table.Cell().Text("Montant retenu (TTC) :").Bold().FontSize(10);
                        table.Cell().Text($"{acte.MontantTtc:N2} MAD").FontSize(10).FontColor(acte.Ecart < 0 ? "#10b981" : "#ef4444").Bold();
                        table.Cell().Text("Écart :").Bold().FontSize(10);
                        table.Cell().Text($"{acte.Ecart:N2} MAD").FontSize(10).FontColor(acte.Ecart < 0 ? "#10b981" : "#ef4444").Bold();
                    });

                    if (!string.IsNullOrEmpty(offre.Verifs))
                    {
                        col.Item().PaddingTop(15).Text("VI. VERIFICATIONS").Bold().FontSize(12).FontColor("#1e3a5f");
                        col.Item().PaddingTop(5).Text(offre.Verifs).FontSize(10);
                    }

                    if (!string.IsNullOrEmpty(offre.NoteAdmin))
                    {
                        col.Item().PaddingTop(10).Text("VII. NOTES D'EVALUATION").Bold().FontSize(12).FontColor("#1e3a5f");
                        col.Item().PaddingTop(5).Text(offre.NoteAdmin).FontSize(10);
                    }

                    col.Item().PaddingTop(20).LineHorizontal(1).LineColor("#e2e8f0");

                    col.Item().PaddingTop(15).Text("SIGNATURES").Bold().FontSize(12).FontColor("#1e3a5f");

                    col.Item().PaddingTop(20).Row(row =>
                    {
                        row.RelativeItem().Column(left =>
                        {
                            left.Item().Text("Pour la Commission d'Evaluation").Bold().FontSize(10);
                            left.Item().PaddingTop(40).LineHorizontal(0.5f).LineColor("#94a3b8");
                            left.Item().PaddingTop(5).Text("Nom et Signature").FontSize(9).FontColor("#64748b");
                        });

                        row.RelativeItem().Column(right =>
                        {
                            right.Item().Text("Le Soumissionnaire").Bold().FontSize(10);
                            right.Item().PaddingTop(40).LineHorizontal(0.5f).LineColor("#94a3b8");
                            right.Item().PaddingTop(5).Text($"{soum.Nom} — Signature").FontSize(9).FontColor("#64748b");
                        });
                    });

                    col.Item().PaddingTop(20).AlignCenter()
                        .Text($"Fait à Casablanca, le {acte.DateSignature.ToString("dd/MM/yyyy")}")
                        .FontSize(10).FontColor("#64748b");
                });

                page.Footer().AlignCenter().Text(text =>
                {
                    text.Span("Page ").FontSize(8).FontColor("#94a3b8");
                    text.CurrentPageNumber().FontSize(8).FontColor("#94a3b8");
                    text.Span(" / ").FontSize(8).FontColor("#94a3b8");
                    text.TotalPages().FontSize(8).FontColor("#94a3b8");
                });
            });
        });

        using var stream = new MemoryStream();
        document.GeneratePdf(stream);
        return stream.ToArray();
    }
}

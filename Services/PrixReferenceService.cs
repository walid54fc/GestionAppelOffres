using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Services;

public class PrixReferenceService
{
    private readonly ApplicationDbContext _context;

    public PrixReferenceService(ApplicationDbContext context)
    {
        _context = context;
    }

    public static (decimal Min, decimal Max) GetSeuils(string? typeMarche, decimal estimation)
    {
        var t = (typeMarche ?? "").Trim().ToLowerInvariant();
        decimal min = t.Contains("travaux") ? 0.80m : 0.75m;
        return (Math.Round(estimation * min, 2), Math.Round(estimation * 1.20m, 2));
    }

    public async Task<PrixReferenceDto?> CalculerAsync(int appelOffreId)
    {
        var appel = await _context.AppelOffres
            .Include(a => a.Offres)
            .ThenInclude(o => o.Soumissionnaire)
            .FirstOrDefaultAsync(a => a.Id == appelOffreId);
        if (appel == null) return null;

        var (seuilMin, seuilMax) = GetSeuils(appel.TypeMarche, appel.EstimationTtc);

        var dto = new PrixReferenceDto
        {
            AppelOffreId = appel.Id,
            TypeMarche = appel.TypeMarche ?? "",
            Estimation = appel.EstimationTtc,
            SeuilMin = seuilMin,
            SeuilMax = seuilMax,
            PrixReference = appel.PrixReference,
            Valide = appel.OffreGagnanteId.HasValue
        };

        if (appel.Offres.Count == 0)
            return dto;

        var offreIds = appel.Offres.Select(o => o.Id).ToList();
        var prixes = await _context.Prixes
            .Where(p => offreIds.Contains(p.OffreId))
            .ToListAsync();

        var montants = appel.Offres.Select(o => new
        {
            OffreId = o.Id,
            SoumissionnaireId = o.SoumissionnaireId,
            Nom = o.Soumissionnaire.Nom,
            Montant = prixes.Where(p => p.OffreId == o.Id).Sum(p => p.MontantTtc)
        }).ToList();

        var m = montants.Average(x => x.Montant);
        var pr = appel.PrixReference ?? Math.Round((appel.EstimationTtc + m) / 2m, 2);
        dto.MoyenneOffres = Math.Round(m, 2);
        dto.PrixReference = pr;

        var classement = montants
            .Select(x => new ClassementOffreDto
            {
                OffreId = x.OffreId,
                SoumissionnaireId = x.SoumissionnaireId,
                SoumissionnaireNom = x.Nom,
                Montant = x.Montant,
                EcartPrixReference = Math.Round(x.Montant - pr, 2)
            })
            .OrderBy(x => Math.Abs(x.Montant - pr))
            .ThenBy(x => x.Montant)
            .ToList();

        for (int i = 0; i < classement.Count; i++)
            classement[i].Rang = i + 1;

        var gagnant = appel.OffreGagnanteId.HasValue
            ? classement.FirstOrDefault(c => c.OffreId == appel.OffreGagnanteId.Value) ?? classement[0]
            : classement[0];
        gagnant.EstGagnant = true;

        dto.Offres = classement;
        dto.Gagnant = gagnant;
        return dto;
    }

    public async Task<PrixReferenceDto?> PersisterAsync(int appelOffreId)
    {
        var appel = await _context.AppelOffres.FindAsync(appelOffreId);
        if (appel == null) return null;

        var dto = await CalculerAsync(appelOffreId);
        if (dto == null) return null;

        appel.PrixReference = dto.PrixReference;
        appel.OffreGagnanteId = dto.Gagnant?.OffreId;
        await _context.SaveChangesAsync();

        dto.Valide = true;
        return dto;
    }

    public async Task<PrixReferenceDto?> ValiderAsync(int appelOffreId)
    {
        var appel = await _context.AppelOffres
            .Include(a => a.Offres)
            .FirstOrDefaultAsync(a => a.Id == appelOffreId);
        if (appel == null) return null;

        var dto = await CalculerAsync(appelOffreId);
        if (dto == null) return null;

        if (dto.Gagnant == null)
            return dto;

        foreach (var o in appel.Offres)
            o.Statut = o.Id == dto.Gagnant.OffreId ? "Retenue" : "Rejetée";

        appel.PrixReference = dto.PrixReference;
        appel.OffreGagnanteId = dto.Gagnant.OffreId;
        appel.Statut = "Attribué";
        await _context.SaveChangesAsync();

        dto.Valide = true;
        return dto;
    }
}

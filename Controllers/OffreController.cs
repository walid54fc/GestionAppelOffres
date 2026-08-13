using System.Security.Claims;
using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using GestionAppelOffre.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OffreController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public OffreController(ApplicationDbContext context)
    {
        _context = context;
    }

    private int? GetSoumissionnaireId()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var user = _context.Users.Find(userId);
        return user?.SoumissionnaireId;
    }

    private string GetRole()
    {
        return User.FindFirst(ClaimTypes.Role)!.Value;
    }

    private bool IsGestionnaire()
    {
        return GetRole() == "Gestionnaire";
    }

    private bool IsSoumissionnaire()
    {
        return GetRole() == "Soumissionnaire";
    }

    [HttpGet]
    public async Task<ActionResult<List<OffreDto>>> GetAll([FromQuery] int? appelOffreId, [FromQuery] int? soumissionnaireId)
    {
        var query = _context.Offres
            .Include(o => o.AppelOffre)
            .Include(o => o.Soumissionnaire)
            .Include(o => o.Prixes)
            .Include(o => o.ActeEngagement)
            .AsQueryable();

        if (appelOffreId.HasValue)
            query = query.Where(o => o.AppelOffreId == appelOffreId.Value);

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null)
                return Ok(new List<OffreDto>());
            query = query.Where(o => o.SoumissionnaireId == soumId.Value);
        }
        else if (soumissionnaireId.HasValue)
        {
            query = query.Where(o => o.SoumissionnaireId == soumissionnaireId.Value);
        }

        var result = await query.OrderByDescending(o => o.DateSoumission)
            .Select(o => new OffreDto
            {
                Id = o.Id,
                DateSoumission = o.DateSoumission,
                Pieces = o.Pieces,
                Verifs = o.Verifs,
                EtatAdmin = o.EtatAdmin,
                NoteAdmin = o.NoteAdmin,
                Statut = o.Statut,
                AppelOffreId = o.AppelOffreId,
                AppelOffreTitre = o.AppelOffre.Titre,
                SoumissionnaireId = o.SoumissionnaireId,
                SoumissionnaireNom = o.Soumissionnaire.Nom,
                MontantTotal = o.Prixes.Sum(p => (decimal?)p.MontantTtc) ?? 0,
                ActeEngagement = o.ActeEngagement != null ? new ActeEngagementDto
                {
                    Id = o.ActeEngagement.Id,
                    DateSignature = o.ActeEngagement.DateSignature,
                    MontantHt = o.ActeEngagement.MontantHt,
                    Tva = o.ActeEngagement.Tva,
                    MontantTtc = o.ActeEngagement.MontantTtc,
                    Ecart = o.ActeEngagement.Ecart,
                    MotifEcart = o.ActeEngagement.MotifEcart,
                    Statut = o.ActeEngagement.Statut,
                    OffreId = o.ActeEngagement.OffreId
                } : null
            }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<OffreDto>> GetById(int id)
    {
        var o = await _context.Offres
            .Include(o => o.AppelOffre)
            .Include(o => o.Soumissionnaire)
            .Include(o => o.Prixes).ThenInclude(p => p.Article)
            .Include(o => o.ActeEngagement)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (o == null) return NotFound();

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null || o.SoumissionnaireId != soumId.Value)
                return Forbid();
        }

        return Ok(new OffreDto
        {
            Id = o.Id,
            DateSoumission = o.DateSoumission,
            Pieces = o.Pieces,
            Verifs = o.Verifs,
            EtatAdmin = o.EtatAdmin,
            NoteAdmin = o.NoteAdmin,
            Statut = o.Statut,
            AppelOffreId = o.AppelOffreId,
            AppelOffreTitre = o.AppelOffre.Titre,
            SoumissionnaireId = o.SoumissionnaireId,
            SoumissionnaireNom = o.Soumissionnaire.Nom,
            MontantTotal = o.Prixes.Sum(p => p.MontantTtc),
            Prixes = o.Prixes.Select(p => new PrixDto
            {
                Id = p.Id,
                PrixUnitaire = p.PrixUnitaire,
                TotalHt = p.TotalHt,
                Tva = p.Tva,
                MontantTtc = p.MontantTtc,
                OffreId = p.OffreId,
                ArticleId = p.ArticleId,
                ArticleDesignation = p.Article.Designation
            }).ToList(),
            ActeEngagement = o.ActeEngagement != null ? new ActeEngagementDto
            {
                Id = o.ActeEngagement.Id,
                DateSignature = o.ActeEngagement.DateSignature,
                MontantHt = o.ActeEngagement.MontantHt,
                Tva = o.ActeEngagement.Tva,
                MontantTtc = o.ActeEngagement.MontantTtc,
                Ecart = o.ActeEngagement.Ecart,
                MotifEcart = o.ActeEngagement.MotifEcart,
                Statut = o.ActeEngagement.Statut,
                OffreId = o.ActeEngagement.OffreId
            } : null
        });
    }

    [HttpPost]
    public async Task<ActionResult<OffreDto>> Create([FromBody] CreateOffreDto dto)
    {
        if (!IsSoumissionnaire())
            return Forbid();

        var soumId = GetSoumissionnaireId();
        if (soumId == null)
            return BadRequest(new { message = "Aucun soumissionnaire associé à votre compte" });

        var appelOffre = await _context.AppelOffres.FindAsync(dto.AppelOffreId);
        if (appelOffre == null) return BadRequest(new { message = "Appel d'offres non trouvé" });

        if (DateOnly.FromDateTime(DateTime.UtcNow) > appelOffre.DateLimite)
            return BadRequest(new { message = "La date limite de dépôt est dépassée" });

        var existing = await _context.Offres.AnyAsync(o =>
            o.AppelOffreId == dto.AppelOffreId && o.SoumissionnaireId == soumId.Value);
        if (existing)
            return Conflict(new { message = "Vous avez déjà déposé une offre pour cet appel" });

        var prixes = dto.Prixes ?? new List<CreatePrixDto>();

        var articles = await _context.Articles
            .Where(a => prixes.Select(p => p.ArticleId).Contains(a.Id))
            .ToDictionaryAsync(a => a.Id);

        decimal montantTtc = 0;
        foreach (var p in prixes)
        {
            if (!articles.TryGetValue(p.ArticleId, out var article)) continue;
            var totalHt = article.Quantite * p.PrixUnitaire;
            montantTtc += totalHt + totalHt * p.Tva / 100;
        }

        var (seuilMin, seuilMax) = PrixReferenceService.GetSeuils(appelOffre.TypeMarche, appelOffre.EstimationTtc);

        if (montantTtc < seuilMin)
            return BadRequest(new
            {
                message = "Le montant proposé est inférieur au seuil autorisé pour cet appel d'offres.",
                code = "OFFRE_ANORMALEMENT_BASSE"
            });

        if (montantTtc > seuilMax)
            return BadRequest(new
            {
                message = "Le montant proposé dépasse le seuil autorisé pour cet appel d'offres.",
                code = "OFFRE_EXCESSIVE"
            });

        var offre = new Offre
        {
            DateSoumission = DateTime.UtcNow,
            Pieces = dto.Pieces,
            Statut = "Déposée",
            AppelOffreId = dto.AppelOffreId,
            SoumissionnaireId = soumId.Value
        };

        _context.Offres.Add(offre);
        await _context.SaveChangesAsync();

        if (prixes.Any())
        {
            foreach (var p in prixes)
            {
                if (!articles.TryGetValue(p.ArticleId, out var article)) continue;

                var totalHt = article.Quantite * p.PrixUnitaire;
                var tvaAmount = totalHt * p.Tva / 100;
                var montantTtcLine = totalHt + tvaAmount;

                var prix = new Prix
                {
                    PrixUnitaire = p.PrixUnitaire,
                    TotalHt = totalHt,
                    Tva = p.Tva,
                    MontantTtc = montantTtcLine,
                    OffreId = offre.Id,
                    ArticleId = p.ArticleId
                };
                _context.Prixes.Add(prix);
            }
            await _context.SaveChangesAsync();
        }

        return CreatedAtAction(nameof(GetById), new { id = offre.Id }, new OffreDto
        {
            Id = offre.Id,
            DateSoumission = offre.DateSoumission,
            Statut = offre.Statut,
            AppelOffreId = offre.AppelOffreId,
            SoumissionnaireId = offre.SoumissionnaireId
        });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateOffreDto dto)
    {
        var offre = await _context.Offres
            .Include(o => o.AppelOffre)
            .Include(o => o.ActeEngagement)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (offre == null) return NotFound();

        if (offre.ActeEngagement?.Statut == "Signé")
            return BadRequest(new { message = "Impossible de modifier: un Acte d'Engagement signé existe déjà" });

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null || offre.SoumissionnaireId != soumId.Value)
                return Forbid();

            if (DateOnly.FromDateTime(DateTime.UtcNow) > offre.AppelOffre.DateLimite)
                return BadRequest(new { message = "La date limite est dépassée, vous ne pouvez plus modifier" });

            offre.Pieces = dto.Pieces ?? offre.Pieces;
            offre.Statut = dto.Statut ?? offre.Statut;
        }
        else if (IsGestionnaire())
        {
            offre.Verifs = dto.Verifs ?? offre.Verifs;
            offre.EtatAdmin = dto.EtatAdmin ?? offre.EtatAdmin;
            offre.NoteAdmin = dto.NoteAdmin ?? offre.NoteAdmin;
            offre.Statut = dto.Statut ?? offre.Statut;
        }
        else
        {
            return Forbid();
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!IsSoumissionnaire())
            return Forbid();

        var offre = await _context.Offres
            .Include(o => o.Prixes)
            .Include(o => o.ActeEngagement)
            .Include(o => o.AppelOffre)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (offre == null) return NotFound();

        var soumId = GetSoumissionnaireId();
        if (soumId == null || offre.SoumissionnaireId != soumId.Value)
            return Forbid();

        if (DateOnly.FromDateTime(DateTime.UtcNow) > offre.AppelOffre.DateLimite)
            return BadRequest(new { message = "La date limite est dépassée, vous ne pouvez plus supprimer" });

        if (offre.ActeEngagement != null)
            return BadRequest(new { message = "Impossible de supprimer: un acte d'engagement est lié" });

        _context.Prixes.RemoveRange(offre.Prixes);
        _context.Offres.Remove(offre);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

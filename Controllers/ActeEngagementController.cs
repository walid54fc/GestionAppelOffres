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
public class ActeEngagementController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly PdfService _pdfService;

    public ActeEngagementController(ApplicationDbContext context, PdfService pdfService)
    {
        _context = context;
        _pdfService = pdfService;
    }

    private int? GetSoumissionnaireId()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var user = _context.Users.Find(userId);
        return user?.SoumissionnaireId;
    }

    private bool IsSoumissionnaire()
    {
        return User.FindFirst(ClaimTypes.Role)!.Value == "Soumissionnaire";
    }

    [HttpGet]
    public async Task<ActionResult<List<ActeEngagementDto>>> GetAll()
    {
        var query = _context.ActeEngagements
            .Include(a => a.Offre).ThenInclude(o => o.Soumissionnaire)
            .Include(a => a.Offre).ThenInclude(o => o.AppelOffre)
            .AsQueryable();

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null)
                return Ok(new List<ActeEngagementDto>());
            query = query.Where(a => a.Offre.SoumissionnaireId == soumId.Value);
        }

        var result = await query.Select(a => new ActeEngagementDto
            {
                Id = a.Id,
                DateSignature = a.DateSignature,
                MontantHt = a.MontantHt,
                Tva = a.Tva,
                MontantTtc = a.MontantTtc,
                Ecart = a.Ecart,
                MotifEcart = a.MotifEcart,
                Statut = a.Statut,
                OffreId = a.OffreId,
                OffreSoumissionnaireNom = a.Offre.Soumissionnaire.Nom,
                AppelOffreTitre = a.Offre.AppelOffre.Titre,
                EstimationInitiale = a.Offre.AppelOffre.EstimationTtc
            }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ActeEngagementDto>> GetById(int id)
    {
        var a = await _context.ActeEngagements
            .Include(a => a.Offre).ThenInclude(o => o.Soumissionnaire)
            .Include(a => a.Offre).ThenInclude(o => o.AppelOffre)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (a == null) return NotFound();

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null || a.Offre.SoumissionnaireId != soumId.Value)
                return Forbid();
        }

        return Ok(new ActeEngagementDto
        {
            Id = a.Id,
            DateSignature = a.DateSignature,
            MontantHt = a.MontantHt,
            Tva = a.Tva,
            MontantTtc = a.MontantTtc,
            Ecart = a.Ecart,
            MotifEcart = a.MotifEcart,
            Statut = a.Statut,
            OffreId = a.OffreId,
            OffreSoumissionnaireNom = a.Offre.Soumissionnaire.Nom,
            AppelOffreTitre = a.Offre.AppelOffre.Titre,
            EstimationInitiale = a.Offre.AppelOffre.EstimationTtc
        });
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<ActeEngagementDto>> Create([FromBody] CreateActeEngagementDto dto)
    {
        var offre = await _context.Offres
            .Include(o => o.AppelOffre)
            .FirstOrDefaultAsync(o => o.Id == dto.OffreId);

        if (offre == null) return BadRequest(new { message = "Offre non trouvée" });

        if (offre.EtatAdmin != "Recevable")
            return BadRequest(new { message = "L'offre doit être jugée recevable avant de créer un acte d'engagement" });

        var existing = await _context.ActeEngagements.AnyAsync(a => a.OffreId == dto.OffreId);
        if (existing)
            return Conflict(new { message = "Un acte d'engagement existe déjà pour cette offre" });

        var ecart = dto.MontantTtc - offre.AppelOffre.EstimationTtc;

        var acte = new ActeEngagement
        {
            OffreId = dto.OffreId,
            DateSignature = dto.DateSignature,
            MontantHt = dto.MontantHt,
            Tva = dto.Tva,
            MontantTtc = dto.MontantTtc,
            Ecart = ecart,
            MotifEcart = dto.MotifEcart,
            Statut = dto.Statut
        };

        _context.ActeEngagements.Add(acte);
        await _context.SaveChangesAsync();

        offre.Statut = "Retenue";
        var appelOffre = await _context.AppelOffres.FindAsync(offre.AppelOffreId);
        if (appelOffre != null) appelOffre.Statut = "Attribué";
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = acte.Id }, new ActeEngagementDto
        {
            Id = acte.Id,
            DateSignature = acte.DateSignature,
            MontantHt = acte.MontantHt,
            Tva = acte.Tva,
            MontantTtc = acte.MontantTtc,
            Ecart = acte.Ecart,
            MotifEcart = acte.MotifEcart,
            Statut = acte.Statut,
            OffreId = acte.OffreId,
            EstimationInitiale = offre.AppelOffre.EstimationTtc
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateActeEngagementDto dto)
    {
        var acte = await _context.ActeEngagements
            .Include(a => a.Offre).ThenInclude(o => o.AppelOffre)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (acte == null) return NotFound();

        if (dto.DateSignature.HasValue) acte.DateSignature = dto.DateSignature.Value;
        if (dto.MontantHt.HasValue) acte.MontantHt = dto.MontantHt.Value;
        if (dto.Tva.HasValue) acte.Tva = dto.Tva.Value;
        if (dto.MontantTtc.HasValue) acte.MontantTtc = dto.MontantTtc.Value;
        if (dto.MotifEcart != null) acte.MotifEcart = dto.MotifEcart;
        if (dto.Statut != null) acte.Statut = dto.Statut;

        acte.Ecart = acte.MontantTtc - acte.Offre.AppelOffre.EstimationTtc;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Delete(int id)
    {
        var acte = await _context.ActeEngagements.FindAsync(id);
        if (acte == null) return NotFound();

        _context.ActeEngagements.Remove(acte);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> DownloadPdf(int id)
    {
        var acte = await _context.ActeEngagements
            .Include(a => a.Offre)
            .FirstOrDefaultAsync(a => a.Id == id);
        if (acte == null) return NotFound();

        if (IsSoumissionnaire())
        {
            var soumId = GetSoumissionnaireId();
            if (soumId == null || acte.Offre.SoumissionnaireId != soumId.Value)
                return Forbid();
        }

        try
        {
            var pdfBytes = _pdfService.GenerateActeEngagementPdf(id);
            return File(pdfBytes, "application/pdf", $"ActeEngagement_{id}.pdf");
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}

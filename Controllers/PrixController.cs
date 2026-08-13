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
public class PrixController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly PrixReferenceService _prixReferenceService;

    public PrixController(ApplicationDbContext context, PrixReferenceService prixReferenceService)
    {
        _context = context;
        _prixReferenceService = prixReferenceService;
    }

    [HttpGet]
    public async Task<ActionResult<List<PrixDto>>> GetAll([FromQuery] int? offreId)
    {
        var query = _context.Prixes
            .Include(p => p.Article)
            .Include(p => p.Offre)
            .AsQueryable();

        if (offreId.HasValue)
            query = query.Where(p => p.OffreId == offreId.Value);

        var result = await query.Select(p => new PrixDto
        {
            Id = p.Id,
            PrixUnitaire = p.PrixUnitaire,
            TotalHt = p.TotalHt,
            Tva = p.Tva,
            MontantTtc = p.MontantTtc,
            OffreId = p.OffreId,
            ArticleId = p.ArticleId,
            ArticleDesignation = p.Article.Designation
        }).ToListAsync();

        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur,Gestionnaire,Soumissionnaire")]
    public async Task<ActionResult<PrixDto>> Create([FromBody] CreatePrixDto dto)
    {
        var article = await _context.Articles.FindAsync(dto.ArticleId);
        if (article == null) return BadRequest(new { message = "Article non trouvé" });

        var totalHt = article.Quantite * dto.PrixUnitaire;
        var tvaAmount = totalHt * dto.Tva / 100;
        var montantTtc = totalHt + tvaAmount;

        var prix = new Prix
        {
            PrixUnitaire = dto.PrixUnitaire,
            TotalHt = totalHt,
            Tva = dto.Tva,
            MontantTtc = montantTtc,
            OffreId = dto.OffreId,
            ArticleId = dto.ArticleId
        };

        _context.Prixes.Add(prix);
        await _context.SaveChangesAsync();

        return Ok(new PrixDto
        {
            Id = prix.Id,
            PrixUnitaire = prix.PrixUnitaire,
            TotalHt = prix.TotalHt,
            Tva = prix.Tva,
            MontantTtc = prix.MontantTtc,
            OffreId = prix.OffreId,
            ArticleId = prix.ArticleId,
            ArticleDesignation = article.Designation
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire,Soumissionnaire")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdatePrixDto dto)
    {
        var prix = await _context.Prixes.Include(p => p.Article).FirstOrDefaultAsync(p => p.Id == id);
        if (prix == null) return NotFound();

        if (dto.PrixUnitaire.HasValue) prix.PrixUnitaire = dto.PrixUnitaire.Value;
        if (dto.Tva.HasValue) prix.Tva = dto.Tva.Value;

        prix.TotalHt = prix.Article.Quantite * prix.PrixUnitaire;
        prix.MontantTtc = prix.TotalHt + (prix.TotalHt * prix.Tva / 100);

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<IActionResult> Delete(int id)
    {
        var prix = await _context.Prixes.FindAsync(id);
        if (prix == null) return NotFound();

        _context.Prixes.Remove(prix);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpGet("reference/{appelOffreId}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<PrixReferenceDto>> Reference(int appelOffreId)
    {
        var dto = await _prixReferenceService.CalculerAsync(appelOffreId);
        if (dto == null) return NotFound();
        return Ok(dto);
    }

    [HttpPost("reference/{appelOffreId}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<PrixReferenceDto>> CalculerEtPersister(int appelOffreId)
    {
        var dto = await _prixReferenceService.PersisterAsync(appelOffreId);
        if (dto == null) return NotFound();
        return Ok(dto);
    }

    [HttpPost("reference/{appelOffreId}/valider")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<PrixReferenceDto>> ValiderGagnant(int appelOffreId)
    {
        var dto = await _prixReferenceService.ValiderAsync(appelOffreId);
        if (dto == null) return NotFound();
        return Ok(dto);
    }
}

using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppelOffreController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AppelOffreController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<AppelOffreDto>>> GetAll([FromQuery] string? statut)
    {
        var query = _context.AppelOffres
            .Include(a => a.Articles)
            .Include(a => a.Offres)
            .AsQueryable();

        if (!string.IsNullOrEmpty(statut))
            query = query.Where(a => a.Statut == statut);

        var result = await query.OrderByDescending(a => a.DatePublication)
            .Select(a => new AppelOffreDto
            {
                Id = a.Id,
                Numero = a.Numero,
                Reference = a.Reference,
                Titre = a.Titre,
                Objet = a.Objet,
                Description = a.Description,
                TypeMarche = a.TypeMarche,
                DatePublication = a.DatePublication,
                DateLimite = a.DateLimite,
                EstimationTtc = a.EstimationTtc,
                Statut = a.Statut,
                ArticlesCount = a.Articles.Count,
                OffresCount = a.Offres.Count
            }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AppelOffreDto>> GetById(int id)
    {
        var a = await _context.AppelOffres
            .Include(a => a.Articles)
            .Include(a => a.Offres)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (a == null) return NotFound();

        return Ok(new AppelOffreDto
        {
            Id = a.Id,
            Numero = a.Numero,
            Reference = a.Reference,
            Titre = a.Titre,
            Objet = a.Objet,
            Description = a.Description,
            TypeMarche = a.TypeMarche,
            DatePublication = a.DatePublication,
            DateLimite = a.DateLimite,
            EstimationTtc = a.EstimationTtc,
            Statut = a.Statut,
            ArticlesCount = a.Articles.Count,
            OffresCount = a.Offres.Count
        });
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<AppelOffreDto>> Create([FromBody] CreateAppelOffreDto dto)
    {
        var appelOffre = new AppelOffre
        {
            Numero = dto.Numero,
            Reference = dto.Reference,
            Titre = dto.Titre,
            Objet = dto.Objet,
            Description = dto.Description,
            TypeMarche = dto.TypeMarche,
            DatePublication = dto.DatePublication,
            DateLimite = dto.DateLimite,
            EstimationTtc = dto.EstimationTtc,
            Statut = dto.Statut
        };

        _context.AppelOffres.Add(appelOffre);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = appelOffre.Id }, new AppelOffreDto
        {
            Id = appelOffre.Id,
            Numero = appelOffre.Numero,
            Reference = appelOffre.Reference,
            Titre = appelOffre.Titre,
            Objet = appelOffre.Objet,
            Description = appelOffre.Description,
            TypeMarche = appelOffre.TypeMarche,
            DatePublication = appelOffre.DatePublication,
            DateLimite = appelOffre.DateLimite,
            EstimationTtc = appelOffre.EstimationTtc,
            Statut = appelOffre.Statut
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAppelOffreDto dto)
    {
        var appelOffre = await _context.AppelOffres.FindAsync(id);
        if (appelOffre == null) return NotFound();

        if (dto.Numero != null) appelOffre.Numero = dto.Numero;
        if (dto.Reference != null) appelOffre.Reference = dto.Reference;
        if (dto.Titre != null) appelOffre.Titre = dto.Titre;
        if (dto.Objet != null) appelOffre.Objet = dto.Objet;
        if (dto.Description != null) appelOffre.Description = dto.Description;
        if (dto.TypeMarche != null) appelOffre.TypeMarche = dto.TypeMarche;
        if (dto.DatePublication.HasValue) appelOffre.DatePublication = dto.DatePublication.Value;
        if (dto.DateLimite.HasValue) appelOffre.DateLimite = dto.DateLimite.Value;
        if (dto.EstimationTtc.HasValue) appelOffre.EstimationTtc = dto.EstimationTtc.Value;
        if (dto.Statut != null) appelOffre.Statut = dto.Statut;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Delete(int id)
    {
        var appelOffre = await _context.AppelOffres
            .Include(a => a.Articles)
            .Include(a => a.Offres)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (appelOffre == null) return NotFound();

        if (appelOffre.Articles.Any() || appelOffre.Offres.Any())
            return BadRequest(new { message = "Impossible de supprimer: des articles ou offres sont liés" });

        _context.AppelOffres.Remove(appelOffre);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SoumissionnaireController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public SoumissionnaireController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<SoumissionnaireDto>>> GetAll()
    {
        var result = await _context.Soumissionnaires
            .Include(s => s.Offres)
            .Select(s => new SoumissionnaireDto
            {
                Id = s.Id,
                Nom = s.Nom,
                Email = s.Email,
                Telephone = s.Telephone,
                OffresCount = s.Offres.Count
            }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<SoumissionnaireDto>> GetById(int id)
    {
        var s = await _context.Soumissionnaires
            .Include(s => s.Offres)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (s == null) return NotFound();

        return Ok(new SoumissionnaireDto
        {
            Id = s.Id,
            Nom = s.Nom,
            Email = s.Email,
            Telephone = s.Telephone,
            OffresCount = s.Offres.Count
        });
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<SoumissionnaireDto>> Create([FromBody] CreateSoumissionnaireDto dto)
    {
        var soumissionnaire = new Soumissionnaire
        {
            Nom = dto.Nom,
            Email = dto.Email,
            Telephone = dto.Telephone
        };

        _context.Soumissionnaires.Add(soumissionnaire);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = soumissionnaire.Id }, new SoumissionnaireDto
        {
            Id = soumissionnaire.Id,
            Nom = soumissionnaire.Nom,
            Email = soumissionnaire.Email,
            Telephone = soumissionnaire.Telephone
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSoumissionnaireDto dto)
    {
        var soumissionnaire = await _context.Soumissionnaires.FindAsync(id);
        if (soumissionnaire == null) return NotFound();

        if (dto.Nom != null) soumissionnaire.Nom = dto.Nom;
        if (dto.Email != null) soumissionnaire.Email = dto.Email;
        if (dto.Telephone != null) soumissionnaire.Telephone = dto.Telephone;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Delete(int id)
    {
        var soumissionnaire = await _context.Soumissionnaires
            .Include(s => s.Offres)
            .FirstOrDefaultAsync(s => s.Id == id);

        if (soumissionnaire == null) return NotFound();

        if (soumissionnaire.Offres.Any())
            return BadRequest(new { message = "Impossible de supprimer: des offres sont liées" });

        _context.Soumissionnaires.Remove(soumissionnaire);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ArticleController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ArticleController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<ArticleDto>>> GetAll([FromQuery] int? appelOffreId)
    {
        var query = _context.Articles.AsQueryable();

        if (appelOffreId.HasValue)
            query = query.Where(a => a.AppelOffreId == appelOffreId.Value);

        var result = await query.Select(a => new ArticleDto
        {
            Id = a.Id,
            Designation = a.Designation,
            Quantite = a.Quantite,
            Unite = a.Unite,
            AppelOffreId = a.AppelOffreId
        }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ArticleDto>> GetById(int id)
    {
        var a = await _context.Articles.FindAsync(id);
        if (a == null) return NotFound();

        return Ok(new ArticleDto
        {
            Id = a.Id,
            Designation = a.Designation,
            Quantite = a.Quantite,
            Unite = a.Unite,
            AppelOffreId = a.AppelOffreId
        });
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<ActionResult<ArticleDto>> Create([FromBody] CreateArticleDto dto)
    {
        var article = new Article
        {
            Designation = dto.Designation,
            Quantite = dto.Quantite,
            Unite = dto.Unite,
            AppelOffreId = dto.AppelOffreId
        };

        _context.Articles.Add(article);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = article.Id }, new ArticleDto
        {
            Id = article.Id,
            Designation = article.Designation,
            Quantite = article.Quantite,
            Unite = article.Unite,
            AppelOffreId = article.AppelOffreId
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateArticleDto dto)
    {
        var article = await _context.Articles.FindAsync(id);
        if (article == null) return NotFound();

        if (dto.Designation != null) article.Designation = dto.Designation;
        if (dto.Quantite.HasValue) article.Quantite = dto.Quantite.Value;
        if (dto.Unite != null) article.Unite = dto.Unite;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur,Gestionnaire")]
    public async Task<IActionResult> Delete(int id)
    {
        var article = await _context.Articles
            .Include(a => a.Prixes)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (article == null) return NotFound();

        if (article.Prixes.Any())
            return BadRequest(new { message = "Impossible de supprimer: des lignes de prix sont liées" });

        _context.Articles.Remove(article);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

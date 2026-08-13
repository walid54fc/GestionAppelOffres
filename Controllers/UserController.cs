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
public class UserController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly AuthService _authService;

    public UserController(ApplicationDbContext context, AuthService authService)
    {
        _context = context;
        _authService = authService;
    }

    [HttpPost]
    [Authorize(Roles = "Administrateur")]
    public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserDto dto)
    {
        var result = await _authService.RegisterAsync(dto.Username, dto.Email, dto.Password, dto.Role, null, dto.SocieteNom);
        if (result == null)
            return Conflict(new { message = "Ce nom d'utilisateur existe déjà" });

        var user = await _context.Users.FindAsync(result.Id);
        if (user == null) return NotFound();

        return CreatedAtAction(nameof(GetById), new { id = user.Id }, new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            Role = user.Role,
            IsActive = user.IsActive,
            SoumissionnaireId = user.SoumissionnaireId
        });
    }

    [HttpGet]
    [Authorize(Roles = "Administrateur")]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        var result = await _context.Users.Select(u => new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            Email = u.Email,
            Role = u.Role,
            IsActive = u.IsActive,
            SoumissionnaireId = u.SoumissionnaireId
        }).ToListAsync();

        return Ok(result);
    }

    [HttpGet("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<ActionResult<UserDto>> GetById(int id)
    {
        var u = await _context.Users.FindAsync(id);
        if (u == null) return NotFound();

        return Ok(new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            Email = u.Email,
            Role = u.Role,
            IsActive = u.IsActive,
            SoumissionnaireId = u.SoumissionnaireId
        });
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserDto dto)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        if (dto.Username != null) user.Username = dto.Username;
        if (dto.Email != null) user.Email = dto.Email;
        if (dto.Password != null) user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
        if (dto.Role != null) user.Role = dto.Role;
        if (dto.IsActive.HasValue) user.IsActive = dto.IsActive.Value;
        if (dto.SoumissionnaireId.HasValue) user.SoumissionnaireId = dto.SoumissionnaireId.Value;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Administrateur")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();

        var currentUserId = int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
        if (user.Id == currentUserId)
            return BadRequest(new { message = "Vous ne pouvez pas supprimer votre propre compte" });

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

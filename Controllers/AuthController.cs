using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using GestionAppelOffre.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;
    private readonly EmailService _emailService;
    private readonly ApplicationDbContext _context;

    public AuthController(AuthService authService, EmailService emailService, ApplicationDbContext context)
    {
        _authService = authService;
        _emailService = emailService;
        _context = context;
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login([FromBody] LoginDto dto)
    {
        var result = await _authService.LoginAsync(dto.Username, dto.Password);
        if (result == null)
            return Unauthorized(new { message = "Identifiant ou mot de passe incorrect" });
        return Ok(result);
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register([FromBody] RegisterDto dto)
    {
        var result = await _authService.RegisterAsync(dto.Username, dto.Email, dto.Password, dto.Role, null, dto.SocieteNom);
        if (result == null)
            return Conflict(new { message = "Ce nom d'utilisateur existe déjà" });
        return Created("", result);
    }

    [Authorize]
    [HttpGet("me")]
    public ActionResult GetCurrentUser()
    {
        return Ok(new
        {
            Id = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,
            Username = User.Identity?.Name,
            Role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value
        });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
    {
        var token = await _authService.ForgotPasswordAsync(dto.Email);
        if (token == null)
            return NotFound(new { message = "Aucun compte associé à cette adresse email" });

        var user = await _context.Users.FirstAsync(u => u.Email == dto.Email);
        try
        {
            await _emailService.SendPasswordResetEmail(dto.Email, user.Username, token);
            return Ok(new { message = "Un email de réinitialisation a été envoyé à votre adresse" });
        }
        catch
        {
            return StatusCode(500, new { message = "Erreur lors de l'envoi de l'email. Veuillez réessayer." });
        }
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
    {
        var result = await _authService.ResetPasswordAsync(dto.Token, dto.NewPassword);
        if (!result)
            return BadRequest(new { message = "Code invalide ou expiré" });

        return Ok(new { message = "Mot de passe réinitialisé avec succès" });
    }
}

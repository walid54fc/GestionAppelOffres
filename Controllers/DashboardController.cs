using System.Security.Claims;
using GestionAppelOffre.Models;
using GestionAppelOffre.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GestionAppelOffre.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly DashboardService _dashboardService;
    private readonly ApplicationDbContext _context;

    public DashboardController(DashboardService dashboardService, ApplicationDbContext context)
    {
        _dashboardService = dashboardService;
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        int? soumissionnaireId = null;
        if (User.FindFirst(ClaimTypes.Role)?.Value == "Soumissionnaire")
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var user = await _context.Users.FindAsync(userId);
            soumissionnaireId = user?.SoumissionnaireId;
        }

        var dashboard = await _dashboardService.GetDashboardAsync(soumissionnaireId);
        return Ok(dashboard);
    }
}

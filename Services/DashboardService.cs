using GestionAppelOffre.DTOs;
using GestionAppelOffre.Models;
using Microsoft.EntityFrameworkCore;

namespace GestionAppelOffre.Services;

public class DashboardService
{
    private readonly ApplicationDbContext _context;

    public DashboardService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardDto> GetDashboardAsync(int? soumissionnaireId = null)
    {
        var offresQuery = soumissionnaireId.HasValue
            ? _context.Offres.Where(o => o.SoumissionnaireId == soumissionnaireId.Value)
            : _context.Offres.AsQueryable();

        var actesQuery = soumissionnaireId.HasValue
            ? _context.ActeEngagements.Where(a => a.Offre.SoumissionnaireId == soumissionnaireId.Value)
            : _context.ActeEngagements.AsQueryable();

        return new DashboardDto
        {
            TotalAppelsOffre = await _context.AppelOffres.CountAsync(),
            AppelsPublies = await _context.AppelOffres.CountAsync(a => a.Statut == "Publié"),
            AppelsClotures = await _context.AppelOffres.CountAsync(a => a.Statut == "Clôturé"),
            AppelsAttribues = await _context.AppelOffres.CountAsync(a => a.Statut == "Attribué"),
            TotalOffres = await offresQuery.CountAsync(),
            OffresDeposees = await offresQuery.CountAsync(o => o.Statut == "Déposée"),
            OffresRecevables = await offresQuery.CountAsync(o => o.Statut == "Recevable"),
            OffresRetenues = await offresQuery.CountAsync(o => o.Statut == "Retenue"),
            TotalSoumissionnaires = soumissionnaireId.HasValue ? 0 : await _context.Soumissionnaires.CountAsync(),
            TotalActesEngagement = await actesQuery.CountAsync(),
            MontantTotalEngages = await actesQuery.SumAsync(a => (decimal?)a.MontantTtc) ?? 0
        };
    }
}

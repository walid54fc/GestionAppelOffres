namespace GestionAppelOffre.DTOs;

public class OffreDto
{
    public int Id { get; set; }
    public DateTime DateSoumission { get; set; }
    public string? Pieces { get; set; }
    public string? Verifs { get; set; }
    public string? EtatAdmin { get; set; }
    public string? NoteAdmin { get; set; }
    public string Statut { get; set; } = null!;
    public int AppelOffreId { get; set; }
    public string? AppelOffreTitre { get; set; }
    public int SoumissionnaireId { get; set; }
    public string? SoumissionnaireNom { get; set; }
    public decimal MontantTotal { get; set; }
    public ActeEngagementDto? ActeEngagement { get; set; }
    public List<PrixDto> Prixes { get; set; } = new();
}

public class CreateOffreDto
{
    public string? Pieces { get; set; }
    public int AppelOffreId { get; set; }
    public int SoumissionnaireId { get; set; }
    public List<CreatePrixDto>? Prixes { get; set; }
}

public class UpdateOffreDto
{
    public string? Pieces { get; set; }
    public string? Verifs { get; set; }
    public string? EtatAdmin { get; set; }
    public string? NoteAdmin { get; set; }
    public string? Statut { get; set; }
}

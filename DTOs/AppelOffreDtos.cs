namespace GestionAppelOffre.DTOs;

public class AppelOffreDto
{
    public int Id { get; set; }
    public string Numero { get; set; } = null!;
    public string Reference { get; set; } = null!;
    public string Titre { get; set; } = null!;
    public string? Objet { get; set; }
    public string? Description { get; set; }
    public string? TypeMarche { get; set; }
    public DateOnly DatePublication { get; set; }
    public DateOnly DateLimite { get; set; }
    public decimal EstimationTtc { get; set; }
    public string Statut { get; set; } = null!;
    public int ArticlesCount { get; set; }
    public int OffresCount { get; set; }
}

public class CreateAppelOffreDto
{
    public string Numero { get; set; } = null!;
    public string Reference { get; set; } = null!;
    public string Titre { get; set; } = null!;
    public string? Objet { get; set; }
    public string? Description { get; set; }
    public string? TypeMarche { get; set; }
    public DateOnly DatePublication { get; set; }
    public DateOnly DateLimite { get; set; }
    public decimal EstimationTtc { get; set; }
    public string Statut { get; set; } = "Brouillon";
}

public class UpdateAppelOffreDto
{
    public string? Numero { get; set; }
    public string? Reference { get; set; }
    public string? Titre { get; set; }
    public string? Objet { get; set; }
    public string? Description { get; set; }
    public string? TypeMarche { get; set; }
    public DateOnly? DatePublication { get; set; }
    public DateOnly? DateLimite { get; set; }
    public decimal? EstimationTtc { get; set; }
    public string? Statut { get; set; }
}

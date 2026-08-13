namespace GestionAppelOffre.DTOs;

public class PrixDto
{
    public int Id { get; set; }
    public decimal PrixUnitaire { get; set; }
    public decimal TotalHt { get; set; }
    public decimal Tva { get; set; }
    public decimal MontantTtc { get; set; }
    public int OffreId { get; set; }
    public int ArticleId { get; set; }
    public string? ArticleDesignation { get; set; }
}

public class CreatePrixDto
{
    public decimal PrixUnitaire { get; set; }
    public decimal Tva { get; set; }
    public int OffreId { get; set; }
    public int ArticleId { get; set; }
}

public class UpdatePrixDto
{
    public decimal? PrixUnitaire { get; set; }
    public decimal? Tva { get; set; }
}

public class PrixReferenceDto
{
    public int AppelOffreId { get; set; }
    public string TypeMarche { get; set; } = "";
    public decimal Estimation { get; set; }
    public decimal MoyenneOffres { get; set; }
    public decimal SeuilMin { get; set; }
    public decimal SeuilMax { get; set; }
    public decimal? PrixReference { get; set; }
    public bool Valide { get; set; }
    public List<ClassementOffreDto> Offres { get; set; } = new();
    public ClassementOffreDto? Gagnant { get; set; }
}

public class ClassementOffreDto
{
    public int OffreId { get; set; }
    public int SoumissionnaireId { get; set; }
    public string SoumissionnaireNom { get; set; } = "";
    public decimal Montant { get; set; }
    public decimal? EcartPrixReference { get; set; }
    public int Rang { get; set; }
    public bool EstGagnant { get; set; }
}

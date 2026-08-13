namespace GestionAppelOffre.DTOs;

public class ActeEngagementDto
{
    public int Id { get; set; }
    public DateOnly DateSignature { get; set; }
    public decimal MontantHt { get; set; }
    public decimal Tva { get; set; }
    public decimal MontantTtc { get; set; }
    public decimal? Ecart { get; set; }
    public string? MotifEcart { get; set; }
    public string Statut { get; set; } = null!;
    public int OffreId { get; set; }
    public string? OffreSoumissionnaireNom { get; set; }
    public string? AppelOffreTitre { get; set; }
    public decimal EstimationInitiale { get; set; }
}

public class CreateActeEngagementDto
{
    public int OffreId { get; set; }
    public DateOnly DateSignature { get; set; }
    public decimal MontantHt { get; set; }
    public decimal Tva { get; set; }
    public decimal MontantTtc { get; set; }
    public string? MotifEcart { get; set; }
    public string Statut { get; set; } = "En préparation";
}

public class UpdateActeEngagementDto
{
    public DateOnly? DateSignature { get; set; }
    public decimal? MontantHt { get; set; }
    public decimal? Tva { get; set; }
    public decimal? MontantTtc { get; set; }
    public string? MotifEcart { get; set; }
    public string? Statut { get; set; }
}

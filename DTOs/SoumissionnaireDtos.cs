namespace GestionAppelOffre.DTOs;

public class SoumissionnaireDto
{
    public int Id { get; set; }
    public string Nom { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Telephone { get; set; } = null!;
    public int OffresCount { get; set; }
}

public class CreateSoumissionnaireDto
{
    public string Nom { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string Telephone { get; set; } = null!;
}

public class UpdateSoumissionnaireDto
{
    public string? Nom { get; set; }
    public string? Email { get; set; }
    public string? Telephone { get; set; }
}

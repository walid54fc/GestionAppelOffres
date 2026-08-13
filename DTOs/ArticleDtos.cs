namespace GestionAppelOffre.DTOs;

public class ArticleDto
{
    public int Id { get; set; }
    public string Designation { get; set; } = null!;
    public decimal Quantite { get; set; }
    public string Unite { get; set; } = null!;
    public int AppelOffreId { get; set; }
}

public class CreateArticleDto
{
    public string Designation { get; set; } = null!;
    public decimal Quantite { get; set; }
    public string Unite { get; set; } = null!;
    public int AppelOffreId { get; set; }
}

public class UpdateArticleDto
{
    public string? Designation { get; set; }
    public decimal? Quantite { get; set; }
    public string? Unite { get; set; }
}

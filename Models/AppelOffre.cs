using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class AppelOffre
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

    public decimal? PrixReference { get; set; }

    public int? OffreGagnanteId { get; set; }

    public virtual Offre? OffreGagnante { get; set; }

    public virtual ICollection<Article> Articles { get; set; } = new List<Article>();

    public virtual ICollection<Offre> Offres { get; set; } = new List<Offre>();
}

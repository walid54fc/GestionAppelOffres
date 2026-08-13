using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class ActeEngagement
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

    public virtual Offre Offre { get; set; } = null!;
}

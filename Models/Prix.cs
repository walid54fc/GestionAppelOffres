using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class Prix
{
    public int Id { get; set; }

    public decimal PrixUnitaire { get; set; }

    public decimal TotalHt { get; set; }

    public decimal Tva { get; set; }

    public decimal MontantTtc { get; set; }

    public int OffreId { get; set; }

    public int ArticleId { get; set; }

    public virtual Article Article { get; set; } = null!;

    public virtual Offre Offre { get; set; } = null!;
}

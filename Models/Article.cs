using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class Article
{
    public int Id { get; set; }

    public string Designation { get; set; } = null!;

    public decimal Quantite { get; set; }

    public string Unite { get; set; } = null!;

    public int AppelOffreId { get; set; }

    public virtual AppelOffre AppelOffre { get; set; } = null!;

    public virtual ICollection<Prix> Prixes { get; set; } = new List<Prix>();
}

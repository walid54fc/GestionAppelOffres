using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class Soumissionnaire
{
    public int Id { get; set; }

    public string Nom { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string Telephone { get; set; } = null!;

    public virtual ICollection<Offre> Offres { get; set; } = new List<Offre>();
}

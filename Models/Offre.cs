using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class Offre
{
    public int Id { get; set; }

    public DateTime DateSoumission { get; set; }

    public string? Pieces { get; set; }

    public string? Verifs { get; set; }

    public string? EtatAdmin { get; set; }

    public string? NoteAdmin { get; set; }

    public string Statut { get; set; } = null!;

    public int AppelOffreId { get; set; }

    public int SoumissionnaireId { get; set; }

    public virtual ActeEngagement? ActeEngagement { get; set; }

    public virtual AppelOffre AppelOffre { get; set; } = null!;

    public virtual ICollection<Prix> Prixes { get; set; } = new List<Prix>();

    public virtual Soumissionnaire Soumissionnaire { get; set; } = null!;
}

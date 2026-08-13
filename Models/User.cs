using System;
using System.Collections.Generic;

namespace GestionAppelOffre.Models;

public partial class User
{
    public int Id { get; set; }

    public string Username { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string PasswordHash { get; set; } = null!;

    public string Role { get; set; } = null!;

    public bool IsActive { get; set; }

    public int? SoumissionnaireId { get; set; }

    public virtual Soumissionnaire? Soumissionnaire { get; set; }

    public string? PasswordResetToken { get; set; }

    public DateTime? PasswordResetExpiry { get; set; }
}

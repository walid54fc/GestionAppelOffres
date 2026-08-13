using System.Net;
using System.Net.Mail;

namespace GestionAppelOffre.Services;

public class EmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    public async Task SendPasswordResetEmail(string toEmail, string username, string resetToken)
    {
        var smtpHost = _config["Email:SmtpHost"]!;
        var smtpPort = int.Parse(_config["Email:SmtpPort"]!);
        var smtpUser = _config["Email:SmtpUser"]!;
        var smtpPass = _config["Email:SmtpPass"]!;
        var fromEmail = _config["Email:FromEmail"]!;
        var fromName = _config["Email:FromName"]!;

        var resetLink = $"http://localhost:5173/forgot-password?token={resetToken}";

        var subject = "Réinitialisation de votre mot de passe - Gestion des Appels d'Offres";

        var body = $@"
<!DOCTYPE html>
<html>
<body style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;'>
  <div style='background: #1e3a5f; color: white; padding: 20px; border-radius: 8px 8px 0 0;'>
    <h1 style='margin: 0; font-size: 1.3rem;'>Gestion des Appels d'Offres</h1>
  </div>
  <div style='background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;'>
    <h2 style='color: #1e3a5f;'>Réinitialisation du mot de passe</h2>
    <p>Bonjour <strong>{username}</strong>,</p>
    <p>Vous avez demandé la réinitialisation de votre mot de passe. Veuillez utiliser le code ci-dessous :</p>
    <div style='background: white; border: 2px dashed #2563eb; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;'>
      <p style='margin: 0; color: #64748b; font-size: 0.9rem;'>Votre code de réinitialisation</p>
      <p style='margin: 8px 0 0 0; font-size: 1.5rem; font-weight: bold; color: #2563eb; letter-spacing: 2px;'>{resetToken}</p>
    </div>
    <p style='color: #64748b; font-size: 0.85rem;'>Ce code expire dans 1 heure.</p>
    <p style='color: #64748b; font-size: 0.85rem;'>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
  </div>
</body>
</html>";

        using var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(smtpUser, smtpPass),
            EnableSsl = true
        };

        var mailMessage = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = subject,
            Body = body,
            IsBodyHtml = true
        };
        mailMessage.To.Add(toEmail);

        await client.SendMailAsync(mailMessage);
    }
}

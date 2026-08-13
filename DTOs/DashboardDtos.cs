namespace GestionAppelOffre.DTOs;

public class DashboardDto
{
    public int TotalAppelsOffre { get; set; }
    public int AppelsPublies { get; set; }
    public int AppelsClotures { get; set; }
    public int AppelsAttribues { get; set; }
    public int TotalOffres { get; set; }
    public int OffresDeposees { get; set; }
    public int OffresRecevables { get; set; }
    public int OffresRetenues { get; set; }
    public int TotalSoumissionnaires { get; set; }
    public int TotalActesEngagement { get; set; }
    public decimal MontantTotalEngages { get; set; }
}

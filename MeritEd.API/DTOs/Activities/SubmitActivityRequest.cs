using System.ComponentModel.DataAnnotations;

namespace MeritEd.API.DTOs.Activities;

public class SubmitActivityRequest
{
    public List<int>? Answers { get; set; }

    [MaxLength(5000)]
    public string? SubmissionText { get; set; }

    [MaxLength(2000)]
    public string? SubmissionLink { get; set; }
}
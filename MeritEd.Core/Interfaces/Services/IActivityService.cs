using MeritEd.Core.Entities;
using MeritEd.Core.Enums;

namespace MeritEd.Core.Interfaces.Services;

public interface IActivityService
{
Task<(bool Success, string Error, Activity? Activity)> SubmitAsync(
    Guid studentId, Guid contentItemId, IReadOnlyList<int>? answers,
    string? submissionText, string? submissionLink);
    Task<(bool Success, string Error, Activity? Activity)> ApproveAsync(
        Guid instructorId, Guid activityId);

    Task<(bool Success, string Error, Activity? Activity)> RejectAsync(
        Guid instructorId, Guid activityId);

    Task<IEnumerable<Activity>> GetMyActivitiesAsync(Guid studentId, Guid courseId);
    Task<IEnumerable<Activity>> GetCourseActivitiesAsync(
        Guid courseId, Guid instructorId, ActivityStatus? status = null);

    Task<IEnumerable<Activity>> GetItemActivitiesAsync(Guid contentItemId, Guid instructorId);
}
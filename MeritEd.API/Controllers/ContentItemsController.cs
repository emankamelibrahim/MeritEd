using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Text.Json;
using MeritEd.API.DTOs.ContentItems;
using MeritEd.Core.Entities;
using MeritEd.Core.Enums;
using MeritEd.Core.Interfaces.Services;
using MeritEd.Core.Services;

namespace MeritEd.API.Controllers;

[ApiController]
[Route("api/sections/{sectionId}/items")]
[Authorize]
public class ContentItemsController : ControllerBase
{
    private readonly IContentItemService _contentItemService;
    private readonly ICourseAccessService _accessService;
    private readonly QuizGradingService _quizGrading;

    public ContentItemsController(IContentItemService contentItemService,
        ICourseAccessService accessService, QuizGradingService quizGrading)
    {
        _contentItemService = contentItemService;
        _accessService = accessService;
        _quizGrading = quizGrading;
    }

    private Guid GetCurrentUserId()
    {
        var sub = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.Parse(sub!);
    }

    private string? ReadQuestions(Quiz quiz, bool includeAnswers)
    {
        if (quiz.Questions == null) return null;
        if (includeAnswers) return quiz.Questions.RootElement.GetRawText();

        var (valid, _, questions) = _quizGrading.Parse(quiz.Questions.RootElement);
        return valid ? _quizGrading.StripAnswers(questions) : null;
    }

    private ContentItemResponse MapToResponse(ContentItem item, bool includeAnswers)
    {
        var response = new ContentItemResponse
        {
            Id = item.Id,
            SectionId = item.SectionId,
            Type = item switch
            {
                FileItem => "File",
                LinkItem => "Link",
                _ => item.GetType().Name
            },
            Title = item.Title,
            OrderIndex = item.OrderIndex,
            IsPublished = item.IsPublished,
            CreatedAt = item.CreatedAt
        };

        switch (item)
        {
            case Lecture lecture:
                response.Body = lecture.Body;
                break;
            case FileItem file:
                response.FileUrl = file.FileUrl;
                response.FileSize = file.FileSize;
                response.MimeType = file.MimeType;
                break;
            case LinkItem link:
                response.ExternalUrl = link.ExternalUrl;
                response.Description = link.Description;
                break;
            case Assignment assignment:
                response.Description = assignment.Description;
                response.DueDate = assignment.DueDate;
                response.BaseXP = assignment.BaseXP;
                response.AllowsRecovery = assignment.AllowsRecovery;
                break;
            case Quiz quiz:
                response.DueDate = quiz.DueDate;
                response.BaseXP = quiz.BaseXP;
                response.AllowsRecovery = quiz.AllowsRecovery;
                response.Questions = ReadQuestions(quiz, includeAnswers);
                break;
        }

        return response;
    }

    [HttpGet]
    public async Task<IActionResult> GetContentItems(Guid sectionId)
    {
        var access = await _accessService.GetAccessForSectionAsync(sectionId, GetCurrentUserId());

        if (access == CourseAccess.None)
            return NotFound();

        if (access == CourseAccess.Preview)
            return StatusCode(403, new { error = "Enroll in this course to view its content." });

        var isOwner = access == CourseAccess.Owner;
        var items = await _contentItemService.GetContentItemsBySectionAsync(sectionId, isOwner);
        return Ok(items.Select(i => MapToResponse(i, includeAnswers: isOwner)));
    }

    [HttpPost]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> CreateContentItem(Guid sectionId,
        CreateContentItemRequest request)
    {
        try
        {
            var instructorId = GetCurrentUserId();
            var item = await _contentItemService.CreateContentItemAsync(
                sectionId, instructorId, request.Type, request.Title,
                request.Body, request.FileUrl, request.FileSize, request.MimeType,
                request.ExternalUrl, request.Description, request.DueDate,
                request.BaseXP, request.AllowsRecovery, request.Questions);

            return CreatedAtAction(nameof(GetContentItems),
                new { sectionId }, MapToResponse(item, includeAnswers: true));
        }
        catch (UnauthorizedAccessException ex)
        {
            return NotFound(new { error = ex.Message });
        }
        catch (JsonException)
        {
            return BadRequest(new { error = "Questions must be valid JSON." });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("{itemId}/publish")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> UpdatePublishStatus(Guid sectionId, Guid itemId,
        UpdatePublishStatusRequest request)
    {
        var instructorId = GetCurrentUserId();
        var item = await _contentItemService.UpdatePublishStatusAsync(
            itemId, instructorId, request.IsPublished);

        if (item == null)
            return NotFound(new { error = "Content item not found or you do not own this course." });

        return Ok(MapToResponse(item, includeAnswers: true));
    }

    [HttpDelete("{itemId}")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> DeleteContentItem(Guid sectionId, Guid itemId)
    {
        var instructorId = GetCurrentUserId();
        var result = await _contentItemService.DeleteContentItemAsync(itemId, instructorId);

        if (!result)
            return NotFound(new { error = "Content item not found or you do not own this course." });

        return Ok(new { message = "Content item deleted successfully." });
    }

    [HttpPut("reorder")]
    [Authorize(Roles = "Instructor")]
    public async Task<IActionResult> ReorderContentItems(Guid sectionId,
        ReorderContentItemsRequest request)
    {
        var instructorId = GetCurrentUserId();
        var result = await _contentItemService.ReorderContentItemsAsync(
            sectionId, instructorId, request.OrderedIds);

        if (!result)
            return NotFound(new { error = "Section not found or you do not own this course." });

        return Ok(new { message = "Content items reordered successfully." });
    }
    [HttpGet("/api/items/{itemId:guid}")]
public async Task<IActionResult> GetContentItem(Guid itemId)
{
    var item = await _contentItemService.GetContentItemAsync(itemId);
    if (item == null) return NotFound();

    var courseId = item.Section.CourseId;
    var access = await _accessService.GetAccessAsync(courseId, GetCurrentUserId());

    if (access == CourseAccess.None) return NotFound();

    if (access == CourseAccess.Preview)
        return StatusCode(403, new { error = "Enroll in this course to view its content." });

    var isOwner = access == CourseAccess.Owner;
    if (!isOwner && (!item.IsPublished || !item.Section.IsPublished))
        return NotFound();

    var response = MapToResponse(item, includeAnswers: isOwner);
    response.CourseId = courseId;
    return Ok(response);
}
}
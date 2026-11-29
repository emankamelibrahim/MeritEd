# MeritEd

An educational management platform that derives student identity from learning behavior, not just scores.

## What is MeritEd?

Most educational platforms measure what you submitted. Not how you learned.

MeritEd tracks the behaviors that actually drive learning — participation, persistence, helping others, and recovery after setbacks — and reflects them back as a meaningful student identity.

Two students can have identical XP and completely different identities. One earned it through assessments. One earned it by helping peers. The platform knows the difference.

## Core Concepts

- **Behavioral Identity** — student identity derived from XP source distribution, not total score
- **Accumulative Progression** — XP only increases, no punishment for setbacks
- **Recovery System** — late work is always possible, at a reduced multiplier
- **Discussion and Collaboration**: course discussion boards with threaded replies, student-accepted answers and instructor verification (XP for discussions is planned, pending a credibility model)
- **Badge System** — milestone rewards that reinforce behavioral diversity

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Backend | ASP.NET Core Web API, C# |
| Database | PostgreSQL |
| ORM | Entity Framework Core |
| Auth | ASP.NET Identity, JWT |
| Version Control | Git, GitHub |

## Project Status

The backend MVP is feature-complete and the React client covers authentication, course browsing and enrollment, instructor course management, quizzes and assignments, the progress card, and the instructor approval queue.

| Area | Status |
|---|---|
| Auth (JWT, rotating refresh token in an httpOnly cookie) | Done |
| Courses, sections, content items (5 types) | Done |
| Enrollment and access control | Done |
| XP ledger, behavioral identity, recovery mechanic | Done |
| Quiz grading (server-side) and assignment review | Done |
| Badges | Done |
| Discussions (API) | Done |
| Dashboards (API) | Done |
| Student and instructor dashboards (UI) | In progress |
| Discussion UI | Planned |
| Integration tests and CI | Planned |
| Deployment | Planned |

## Documentation

- [Requirements](/docs/requirements/functional.md)
- [Business Rules](/docs/requirements/business-rules.md)
- [Architecture Decisions](/docs/architecture/decisions.md)
- [Domain Model](/docs/architecture/domain-model.md)
- [API Design](/docs/architecture/api-design.md)
- [Security Strategy](/docs/architecture/security.md)
- [Sprint Plan](/docs/planning/sprints.md)
- [Unit Tests](/docs/testing/unit-tests.md)


## Running Locally

**Prerequisites:** .NET 10 SDK, Node.js 24+, PostgreSQL 17, Git.

**1. Clone and create the database**
```powershell
git clone https://github.com/emankamelibrahim/MeritEd.git
cd MeritEd
psql -U postgres -c "CREATE DATABASE merited;"
```

**2. Configure the API.** Secrets stay out of the repo, so set the connection string and JWT key with User Secrets:
```powershell
cd MeritEd.API
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=merited;Username=postgres;Password=<your-password>"
dotnet user-secrets set "Jwt:Key" "<a-random-string-of-at-least-32-characters>"
dotnet ef database update
cd ..
```
If `dotnet ef` isn't found, install it once with `dotnet tool install --global dotnet-ef`.

**3. Install the client**
```powershell
cd client
npm install
cd ..
```

**4. Run both**
```powershell
dotnet run --project MeritEd.API --launch-profile https
```
```powershell
cd client
npm run dev
```
The API listens on `https://localhost:7167` (API reference at `/scalar/v1`) and the client on `http://localhost:5173`. If the browser complains about the certificate, run `dotnet dev-certs https --trust` once. In VS Code, the `dev` task in `.vscode/tasks.json` starts both.

**5. Create an admin.** Self-registration can't create admins. Register a user, then promote them in psql (`Role` 2 is Admin):
```sql
UPDATE "AspNetUsers" SET "Role" = 2, "IsApproved" = true WHERE "Email" = 'you@example.com';
```
Instructors register themselves and wait for an admin to approve them.

## License

MIT

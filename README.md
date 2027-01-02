# InkFlow – Digital Publishing & Editorial Workflow Management System

InkFlow is a full-stack digital publishing platform designed to simplify article creation, editorial review, publishing, and content discovery.

The platform provides separate dashboards for Authors, Editors, Publishers, and Readers, with role-based access control and an AI-powered writing assistant.

## Key Features

See the [manual end-to-end QA report](docs/INKFLOW_QA_REPORT.md) for tested workflows, results and coverage limits.

### Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Role-based access for Authors, Editors, Publishers, and Readers.

### Author Dashboard
- Create, edit, and delete article drafts.
- Submit articles for editorial review.
- View article status and editorial feedback.
- Edit and resubmit articles when revisions are requested.
- AI-powered article idea discovery.
- AI-generated article title suggestions.
- AI-assisted grammar and writing improvement.

### Editor Dashboard
- View articles submitted for review.
- Start the editorial review process.
- Approve articles for publication.
- Request revisions with feedback.
- Reject articles when necessary.

### Publisher Dashboard
- View approved articles.
- Schedule articles for publication.
- Publish articles.
- Manage scheduled and published content.

### Reader Dashboard
- Explore published articles.
- Read articles.
- Search for articles.
- Like and unlike articles.
- Comment on articles.
- Bookmark articles.
- Manage reader profile.

## AI Integration

InkFlow uses the **Google Gemini API** for AI generation in local and cloud deployments.

The AI features include:

1. **Content Idea Discovery:** Generates article ideas based on existing published article titles and subtitles.
2. **AI Title Generation:** Suggests creative titles based on article content.
3. **AI Improve Writing:** Improves grammar, clarity, sentence structure, and readability while preserving the author's original meaning.

Set `GEMINI_API_KEY` to your Gemini API key. The default model is `gemini-3.5-flash-lite`. Set `GEMINI_MODEL` to override it. Usage is subject to Google's model and account limits.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Frontend Tooling | Vite, React Router |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| AI Integration | Google Gemini API |
| Build Tool | Maven |
| Development Tools | IntelliJ IDEA, VS Code, Git, GitHub |

## Article Publishing Workflow

InkFlow follows a structured editorial publishing process:

1. Author creates an article and saves it as a draft.
2. Author submits the article for editorial review.
3. Editor reviews the article and either approves it or requests revisions.
4. Author updates and resubmits the article if revisions are requested.
5. Publisher schedules the approved article or publishes it.
6. Published articles become available to Readers.

## Project Architecture

The application follows a frontend-backend architecture:

- **React Frontend:** Provides role-specific dashboards and user interfaces.
- **Spring Boot Backend:** Handles business logic, REST APIs, authentication, and publishing workflows.
- **PostgreSQL Database:** Stores users, articles, and related application data.
- **Gemini AI Service:** Provides AI text generation through the Gemini API.

## Running the Project Locally

### Prerequisites

- Java 21
- Node.js and npm
- PostgreSQL
- Gemini API key for AI features
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Vagisha0022/inkflow-digital-publishing.git
cd inkflow-digital-publishing
```

### 2. Configure PostgreSQL

Create a PostgreSQL database named `inkflow`.

Configure your database connection details in the backend's `application.properties` file.

### 3. Start the Backend

Open the backend project in IntelliJ IDEA and run the Spring Boot application.

Alternatively, on Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

`http://localhost:8080`

### 4. Configure AI

Create an API key in [Google AI Studio](https://aistudio.google.com/apikey). Set `GEMINI_API_KEY` in your backend environment or IntelliJ run configuration. For Render, add it under the service's Environment settings. Optionally set `GEMINI_MODEL` to a supported model ID. Keep the key out of source control and frontend configuration. The backend can start without a key, but AI requests will return an unavailable response until one is configured.

### 5. Start the Frontend

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## Testing

The backend includes a Spring Boot application context test. Additional automated tests can be added for individual services, APIs, and workflows.

## Future Improvements

- Comprehensive automated testing.
- Cloud deployment.
- Enhanced content discovery and recommendation capabilities.
- Further performance and accessibility improvements.

## Author

**Vagisha Vashistha**

- GitHub: [Vagisha0022](https://github.com/Vagisha0022)

---

*InkFlow – Making digital publishing and editorial collaboration simpler.*

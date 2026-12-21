# InkFlow – Digital Publishing & Editorial Workflow Management System

InkFlow is a full-stack digital publishing platform designed to simplify article creation, editorial review, publishing, and content discovery.

The platform provides separate dashboards for Authors, Editors, Publishers, and Readers, with role-based access control and an AI-powered writing assistant.

## Key Features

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

InkFlow integrates a locally running AI model using **Ollama and Llama 3.2**.

The AI features include:

1. **Content Idea Discovery:** Generates article ideas based on existing published article titles and subtitles.
2. **AI Title Generation:** Suggests creative titles based on article content.
3. **AI Improve Writing:** Improves grammar, clarity, sentence structure, and readability while preserving the author's original meaning.

The AI functionality runs locally without requiring a paid AI API subscription.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Frontend Tooling | Vite, React Router |
| Backend | Java 21, Spring Boot |
| Security | Spring Security, JWT |
| Database | PostgreSQL |
| ORM | Spring Data JPA, Hibernate |
| AI Integration | Ollama, Llama 3.2 |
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
- **Ollama AI Service:** Provides locally hosted AI capabilities.

## Running the Project Locally

### Prerequisites

- Java 21
- Node.js and npm
- PostgreSQL
- Ollama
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

### 4. Start the AI Service

Install Ollama and download the Llama 3.2 model:

```bash
ollama pull llama3.2
```

Ensure the Ollama service is running and accessible to the backend.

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
package com.inkflow.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AIService {
    private final RestClient restClient;
    private final String apiKey;
    private final String model;
    private final ArticleRepository articleRepository;

    public AIService(@Value("${gemini.api-key:}") String apiKey,
                     @Value("${gemini.model:gemini-3.5-flash-lite}") String model,
                     ArticleRepository articleRepository) {
        this.apiKey = apiKey;
        this.model = model;
        this.articleRepository = articleRepository;
        this.restClient = RestClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com/v1beta")
                .build();
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private record Part(String text, Boolean thought) {
        Part(String text) { this(text, null); }
    }
    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Content(List<Part> parts) {}
    private record GenerateRequest(List<Content> contents) {}
    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Candidate(Content content) {}
    @JsonIgnoreProperties(ignoreUnknown = true)
    private record GenerateResponse(List<Candidate> candidates) {}

    private String generateResponse(String prompt) {
        if (apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI service is not configured");
        }
        GenerateRequest request = new GenerateRequest(List.of(new Content(List.of(new Part(prompt)))));
        GenerateResponse response;
        try {
            response = restClient.post()
                    .uri("/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .body(request)
                    .retrieve()
                    .body(GenerateResponse.class);
        } catch (RestClientResponseException exception) {
            if (exception.getStatusCode().value() == 429) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "AI rate limit reached. Try again later.");
            }
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI provider request failed");
        } catch (RestClientException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI provider is unavailable");
        }
        if (response == null || response.candidates() == null || response.candidates().isEmpty()
                || response.candidates().getFirst().content() == null
                || response.candidates().getFirst().content().parts() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI returned no text");
        }
        String result = response.candidates().getFirst().content().parts().stream()
                .filter(part -> !Boolean.TRUE.equals(part.thought()) && part.text() != null)
                .map(Part::text)
                .collect(Collectors.joining());
        if (result.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI returned no text");
        }
        return result;
    }

    public String generateSuggestions(String prompt) {
        return generateResponse(prompt);
    }

    public String discoverIdeas(String focus) {
        List<String> titles = articleRepository.findRecentTitlesByStatus(
                ArticleStatus.PUBLISHED, PageRequest.of(0, 10));
        String references = titles.isEmpty() ? "No published titles available."
                : String.join("\n", titles);
        return generateResponse("Suggest 5 original article ideas for this area of interest: " + focus
                + "\nUse these published titles as inspiration only. Avoid repeating them.\n" + references
                + "\nFormat each idea as a numbered item with a Title, Unique Angle, "
                + "and Why it's worth exploring. Use those exact labels followed by colons.");
    }

    public String generateTitles(String topic) {
        return generateResponse("Generate 5 creative and engaging article titles for the following topic: " + topic);
    }

    public String suggestTags(String content) {
        return generateResponse("Suggest 10 relevant tags for this article. Return only the tags: " + content);
    }

    public String summarizeArticle(String content) {
        return generateResponse("Write a concise summary of the following article in 3 to 5 sentences: " + content);
    }

    public String improveContent(String content) {
        return generateResponse("Improve the grammar, clarity, readability and sentence structure of the following article. "
                + "Preserve its original meaning: " + content);
    }
}

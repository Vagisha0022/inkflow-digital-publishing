
package com.inkflow.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class AIService {

    private final RestClient restClient;

    public AIService() {
        this.restClient = RestClient.builder()
                .baseUrl("http://localhost:11434")
                .build();
    }

    private String generateResponse(String prompt) {

        Map<String, Object> request = Map.of(
                "model", "llama3.2",
                "prompt", prompt,
                "stream", false
        );

        Map response = restClient.post()
                .uri("/api/generate")
                .body(request)
                .retrieve()
                .body(Map.class);

        if (response == null || response.get("response") == null) {
            throw new RuntimeException("AI failed to generate response");
        }

        return response.get("response").toString();
    }

    // Existing AI suggestions
    public String generateSuggestions(String prompt) {
        return generateResponse(prompt);
    }

    // Generate article titles
    public String generateTitles(String topic) {

        String prompt = "Generate 5 creative and engaging article titles "
                + "for the following topic: " + topic;

        return generateResponse(prompt);
    }

    // Suggest article tags
    public String suggestTags(String content) {

        String prompt = "Suggest 10 relevant tags for this article. "
                + "Return only the tags: " + content;

        return generateResponse(prompt);
    }

    // Summarize article
    public String summarizeArticle(String content) {

        String prompt = "Write a concise summary of the following article "
                + "in 3 to 5 sentences: " + content;

        return generateResponse(prompt);
    }

    // Improve article content
    public String improveContent(String content) {

        String prompt = "Improve the grammar, clarity, readability and "
                + "sentence structure of the following article. "
                + "Preserve its original meaning: " + content;

        return generateResponse(prompt);
    }
}

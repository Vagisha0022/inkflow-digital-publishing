
package com.inkflow.controller;

import com.inkflow.service.AIService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/discover-ideas")
    public ResponseEntity<?> discoverIdeas(@RequestBody Map<String, String> request) {
        String focus = request.get("focus");
        if (!isValid(focus)) {
            return badRequest("Area of interest cannot be empty or exceed 5000 characters");
        }
        return ResponseEntity.ok(Map.of("ideas", aiService.discoverIdeas(focus)));
    }

    // Existing AI suggestions
    @PostMapping("/suggestions")
    public ResponseEntity<?> generateSuggestions(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (!isValid(prompt)) {
            return badRequest("Prompt cannot be empty or exceed 5000 characters");
        }

        return ResponseEntity.ok(
                Map.of("suggestions",
                        aiService.generateSuggestions(prompt))
        );
    }

    // Generate article titles
    @PostMapping("/titles")
    public ResponseEntity<?> generateTitles(
            @RequestBody Map<String, String> request) {

        String topic = request.get("topic");

        if (!isValid(topic)) {
            return badRequest("Topic cannot be empty or exceed 5000 characters");
        }

        return ResponseEntity.ok(
                Map.of("titles", aiService.generateTitles(topic))
        );
    }

    // Suggest article tags
    @PostMapping("/tags")
    public ResponseEntity<?> suggestTags(
            @RequestBody Map<String, String> request) {

        String content = request.get("content");

        if (!isValid(content)) {
            return badRequest("Content cannot be empty or exceed 5000 characters");
        }

        return ResponseEntity.ok(
                Map.of("tags", aiService.suggestTags(content))
        );
    }

    // Summarize article
    @PostMapping("/summarize")
    public ResponseEntity<?> summarizeArticle(
            @RequestBody Map<String, String> request) {

        String content = request.get("content");

        if (!isValid(content)) {
            return badRequest("Content cannot be empty or exceed 5000 characters");
        }

        return ResponseEntity.ok(
                Map.of("summary", aiService.summarizeArticle(content))
        );
    }

    // Improve article content
    @PostMapping("/improve")
    public ResponseEntity<?> improveContent(
            @RequestBody Map<String, String> request) {

        String content = request.get("content");

        if (!isValid(content)) {
            return badRequest("Content cannot be empty or exceed 5000 characters");
        }

        return ResponseEntity.ok(
                Map.of("improvedContent",
                        aiService.improveContent(content))
        );
    }

    private boolean isValid(String value) {
        return value != null
                && !value.isBlank()
                && value.length() <= 5000;
    }

    private ResponseEntity<?> badRequest(String message) {
        return ResponseEntity.badRequest()
                .body(Map.of("message", message));
    }
}

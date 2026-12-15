
package com.inkflow.controller;

import com.inkflow.service.AIService;
import org.springframework.http.HttpStatus;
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

    @PostMapping("/suggestions")
    public ResponseEntity<?> generateSuggestions(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Prompt cannot be empty"));
        }

        if (prompt.length() > 5000) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Prompt cannot exceed 5000 characters"));
        }

        String suggestions = aiService.generateSuggestions(prompt);

        return ResponseEntity.ok(
                Map.of("suggestions", suggestions)
        );
    }
}

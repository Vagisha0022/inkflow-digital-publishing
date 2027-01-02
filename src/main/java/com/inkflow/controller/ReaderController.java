
package com.inkflow.controller;

import com.inkflow.dto.ArticleResponse;
import com.inkflow.service.ReaderService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reader")
public class ReaderController {

    private final ReaderService readerService;

    public ReaderController(ReaderService readerService) {
        this.readerService = readerService;
    }

    @GetMapping("/articles")
    public List<ArticleResponse> getPublishedArticles() {
        return readerService.getPublishedArticles();
    }
    @GetMapping("/liked-articles")
    public List<ArticleResponse> getLikedArticles(
            Authentication authentication) {

        return readerService.getLikedArticles(authentication);
    }
    @GetMapping("/articles/{id}")
    public ArticleResponse getPublishedArticle(
            @PathVariable Long id,
            Authentication authentication) {

        return readerService.getPublishedArticle(id, authentication);
    }

    @GetMapping("/search")
    public List<ArticleResponse> searchArticles(
            @RequestParam String keyword) {

        return readerService.searchArticles(keyword);
    }
}

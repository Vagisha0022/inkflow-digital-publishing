
package com.inkflow.controller;

import com.inkflow.service.ArticleLikeService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reader/articles")
public class ArticleLikeController {

    private final ArticleLikeService articleLikeService;

    public ArticleLikeController(ArticleLikeService articleLikeService) {
        this.articleLikeService = articleLikeService;
    }

    @PostMapping("/{articleId}/like")
    public String likeArticle(
            @PathVariable Long articleId,
            Authentication authentication) {

        return articleLikeService.likeArticle(
                articleId,
                authentication.getName()
        );
    }

    @DeleteMapping("/{articleId}/like")
    public String unlikeArticle(
            @PathVariable Long articleId,
            Authentication authentication) {

        return articleLikeService.unlikeArticle(
                articleId,
                authentication.getName()
        );
    }

    @GetMapping("/{articleId}/likes")
    public long getLikeCount(@PathVariable Long articleId) {
        return articleLikeService.getLikeCount(articleId);
    }
}

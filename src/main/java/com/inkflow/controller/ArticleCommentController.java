
package com.inkflow.controller;

import com.inkflow.dto.ArticleCommentResponse;
import com.inkflow.service.ArticleCommentService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reader/articles")
public class ArticleCommentController {

    private final ArticleCommentService commentService;

    public ArticleCommentController(ArticleCommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/{articleId}/comments")
    public ArticleCommentResponse addComment(
            @PathVariable Long articleId,
            @RequestBody CommentRequest request,
            Authentication authentication) {

        return commentService.addComment(
                articleId,
                request.getContent(),
                authentication.getName()
        );
    }

    @GetMapping("/{articleId}/comments")
    public List<ArticleCommentResponse> getComments(
            @PathVariable Long articleId) {

        return commentService.getComments(articleId);
    }

    @DeleteMapping("/comments/{commentId}")
    public String deleteComment(
            @PathVariable Long commentId,
            Authentication authentication) {

        return commentService.deleteComment(
                commentId,
                authentication.getName()
        );
    }

    public static class CommentRequest {

        private String content;

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}

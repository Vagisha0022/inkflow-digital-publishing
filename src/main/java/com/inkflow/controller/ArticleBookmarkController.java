
package com.inkflow.controller;

import com.inkflow.dto.BookmarkResponse;
import com.inkflow.service.ArticleBookmarkService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reader")
public class ArticleBookmarkController {

    private final ArticleBookmarkService bookmarkService;

    public ArticleBookmarkController(
            ArticleBookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @PostMapping("/articles/{articleId}/bookmark")
    public String addBookmark(
            @PathVariable Long articleId,
            Authentication authentication) {

        return bookmarkService.addBookmark(
                articleId,
                authentication.getName()
        );
    }

    @DeleteMapping("/articles/{articleId}/bookmark")
    public String removeBookmark(
            @PathVariable Long articleId,
            Authentication authentication) {

        return bookmarkService.removeBookmark(
                articleId,
                authentication.getName()
        );
    }

    @GetMapping("/bookmarks")
    public List<BookmarkResponse> getMyBookmarks(
            Authentication authentication) {

        return bookmarkService.getMyBookmarks(
                authentication.getName()
        );
    }
}

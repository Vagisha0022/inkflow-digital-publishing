
package com.inkflow.service;

import com.inkflow.dto.BookmarkResponse;
import com.inkflow.entity.Article;
import com.inkflow.entity.ArticleBookmark;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.enums.Role;
import com.inkflow.repository.ArticleBookmarkRepository;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ArticleBookmarkService {

    private final ArticleBookmarkRepository bookmarkRepository;
    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    public ArticleBookmarkService(
            ArticleBookmarkRepository bookmarkRepository,
            ArticleRepository articleRepository,
            UserRepository userRepository) {
        this.bookmarkRepository = bookmarkRepository;
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public String addBookmark(Long articleId, String email) {

        User user = getReader(email);

        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Cannot bookmark an unpublished article");
        }

        if (bookmarkRepository.existsByArticleIdAndUserId(
                articleId, user.getId())) {
            throw new RuntimeException("Article already bookmarked");
        }

        ArticleBookmark bookmark = new ArticleBookmark();
        bookmark.setArticle(article);
        bookmark.setUser(user);

        bookmarkRepository.save(bookmark);

        return "Article bookmarked successfully";
    }

    @Transactional
    public String removeBookmark(Long articleId, String email) {

        User user = getReader(email);

        ArticleBookmark bookmark = bookmarkRepository
                .findByArticleIdAndUserId(articleId, user.getId())
                .orElseThrow(() -> new RuntimeException("Bookmark not found"));

        bookmarkRepository.delete(bookmark);

        return "Bookmark removed successfully";
    }

    @Transactional(readOnly = true)
    public List<BookmarkResponse> getMyBookmarks(String email) {

        User user = getReader(email);

        return bookmarkRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .filter(bookmark ->
                        bookmark.getArticle().getStatus() == ArticleStatus.PUBLISHED)
                .map(bookmark -> {
                    Article article = bookmark.getArticle();

                    return new BookmarkResponse(
                            article.getId(),
                            article.getTitle(),
                            article.getSubtitle(),
                            article.getAuthor().getEmail(),
                            article.getPublishedAt(),
                            bookmark.getCreatedAt()
                    );
                })
                .toList();
    }

    private User getReader(String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.READER) {
            throw new RuntimeException("Only readers can manage bookmarks");
        }

        return user;
    }
}

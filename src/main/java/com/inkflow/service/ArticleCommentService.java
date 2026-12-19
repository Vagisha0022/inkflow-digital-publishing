
package com.inkflow.service;

import com.inkflow.dto.ArticleCommentResponse;
import com.inkflow.entity.Article;
import com.inkflow.entity.ArticleComment;
import com.inkflow.entity.User;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.enums.Role;
import com.inkflow.repository.ArticleCommentRepository;
import com.inkflow.repository.ArticleRepository;
import com.inkflow.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ArticleCommentService {

    private final ArticleCommentRepository commentRepository;
    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;

    public ArticleCommentService(
            ArticleCommentRepository commentRepository,
            ArticleRepository articleRepository,
            UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.articleRepository = articleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ArticleCommentResponse addComment(
            Long articleId, String content, String email) {

        if (content == null || content.trim().isEmpty()) {
            throw new IllegalArgumentException("Comment cannot be empty");
        }

        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Cannot comment on unpublished articles");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.READER) {
            throw new RuntimeException("Only readers can comment");
        }

        ArticleComment comment = new ArticleComment();
        comment.setArticle(article);
        comment.setUser(user);
        comment.setContent(content.trim());

        ArticleComment savedComment = commentRepository.save(comment);

        return mapToResponse(savedComment);
    }

    @Transactional(readOnly = true)
    public List<ArticleCommentResponse> getComments(Long articleId) {

        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new RuntimeException("Article not found"));

        if (article.getStatus() != ArticleStatus.PUBLISHED) {
            throw new RuntimeException("Article is not published");
        }

        return commentRepository
                .findByArticleIdOrderByCreatedAtDesc(articleId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional
    public String deleteComment(Long commentId, String email) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != Role.READER) {
            throw new RuntimeException("Only readers can delete comments");
        }

        ArticleComment comment = commentRepository
                .findByIdAndUserId(commentId, user.getId())
                .orElseThrow(() -> new RuntimeException(
                        "Comment not found or you are not authorized to delete it"));

        commentRepository.delete(comment);

        return "Comment deleted successfully";
    }

    private ArticleCommentResponse mapToResponse(ArticleComment comment) {
        return new ArticleCommentResponse(
                comment.getId(),
                comment.getContent(),
                comment.getUser().getEmail(),
                comment.getCreatedAt()
        );
    }
}

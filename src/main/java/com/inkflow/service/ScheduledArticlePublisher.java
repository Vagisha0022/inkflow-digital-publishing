
package com.inkflow.service;

import com.inkflow.entity.Article;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class ScheduledArticlePublisher {

    private final ArticleRepository articleRepository;
    private final PublisherService publisherService;

    public ScheduledArticlePublisher(
            ArticleRepository articleRepository,
            PublisherService publisherService) {
        this.articleRepository = articleRepository;
        this.publisherService = publisherService;
    }

    @Scheduled(fixedRate = 60000)
    public void publishScheduledArticles() {

        List<Article> dueArticles =
                articleRepository.findByStatusAndScheduledAtLessThanEqual(
                        ArticleStatus.SCHEDULED,
                        LocalDateTime.now()
                );

        for (Article article : dueArticles) {
            publisherService.publishArticle(article.getId());
        }
    }
}

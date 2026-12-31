
package com.inkflow.service;

import com.inkflow.entity.Article;
import com.inkflow.enums.ArticleStatus;
import com.inkflow.repository.ArticleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;

@Component
public class ScheduledArticlePublisher {
    private static final Logger logger = LoggerFactory.getLogger(ScheduledArticlePublisher.class);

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
                        LocalDateTime.now(ZoneOffset.UTC)
                );

        for (Article article : dueArticles) {
            try {
                publisherService.publishArticle(article.getId());
            } catch (RuntimeException exception) {
                logger.warn("Could not publish scheduled article {}", article.getId(), exception);
            }
        }
    }
}

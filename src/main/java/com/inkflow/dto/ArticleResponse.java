
package com.inkflow.dto;

import com.inkflow.enums.ArticleStatus;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ArticleResponse {

    private Long id;
    private String title;
    private String subtitle;
    private String content;
    private ArticleStatus status;
    private String authorEmail;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime submittedAt;
}

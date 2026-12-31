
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

    private String rejectionStage;
    private String rejectedByEmail;
    private LocalDateTime rejectedAt;
    private String rejectionReason;

    private String authorEmail;
    private String editorEmail;

    private String revisionFeedback;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;

    private LocalDateTime scheduledAt;
    private LocalDateTime publishedAt;
}

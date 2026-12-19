
package com.inkflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ArticleRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title cannot exceed 200 characters")
    private String title;

    @Size(max = 300, message = "Subtitle cannot exceed 300 characters")
    private String subtitle;

    @NotBlank(message = "Article content is required")
    private String content;
}

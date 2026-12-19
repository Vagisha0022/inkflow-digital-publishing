
package com.inkflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RevisionRequest {

    @NotBlank(message = "Feedback cannot be empty")
    @Size(max = 5000, message = "Feedback cannot exceed 5000 characters")
    private String feedback;
}

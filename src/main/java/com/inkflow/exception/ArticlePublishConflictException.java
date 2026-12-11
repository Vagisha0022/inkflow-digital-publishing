package com.inkflow.exception;

public class ArticlePublishConflictException extends RuntimeException {

    public ArticlePublishConflictException(String message) {
        super(message);
    }
}

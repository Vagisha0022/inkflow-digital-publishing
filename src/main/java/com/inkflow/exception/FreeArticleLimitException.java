package com.inkflow.exception;

public class FreeArticleLimitException extends RuntimeException {

    public FreeArticleLimitException(String message) {
        super(message);
    }
}

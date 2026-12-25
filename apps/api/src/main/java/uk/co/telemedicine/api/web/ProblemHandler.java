package uk.co.telemedicine.api.web;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import uk.co.telemedicine.api.identity.AccessRefusedException;

/**
 * Turns every failure into the contract's Problem. It never repeats what the client sent, or says why
 * access was refused.
 */
@RestControllerAdvice
class ProblemHandler {
    private static final Logger LOG = LoggerFactory.getLogger(ProblemHandler.class);

    record Problem(String title, int status, String code) {
    }

    @ExceptionHandler
    ResponseEntity<Problem> handle(AccessRefusedException refusal) {
        if (refusal.getSuppressed().length > 0) {
            LOG.error("A refusal could not be written to the audit log", refusal);
        }
        return handle(refusal.isConcealed() ? ProblemException.notFound() : ProblemException.notAllowed());
    }

    @ExceptionHandler
    ResponseEntity<Problem> handle(ProblemException problem) {
        return reply(problem.status(), problem.code(), problem.getMessage());
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, TypeMismatchException.class})
    ResponseEntity<Problem> handleUnreadable() {
        return handle(ProblemException.invalidRequest("The request is not valid"));
    }

    @ExceptionHandler
    ResponseEntity<Problem> handle(Exception failure) {
        // Spring's own refusals, such as an unknown address or a missing field.
        if (failure instanceof ErrorResponse known && known.getStatusCode().is4xxClientError()) {
            return known.getStatusCode().value() == 404
                    ? handle(ProblemException.notFound())
                    : reply(known.getStatusCode(), "invalid_request", "The request is not valid");
        }
        LOG.error("A request failed", failure);
        return reply(HttpStatus.INTERNAL_SERVER_ERROR, "unavailable", "Something went wrong");
    }

    private static ResponseEntity<Problem> reply(HttpStatusCode status, String code, String title) {
        return ResponseEntity.status(status).contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(new Problem(title, status.value(), code));
    }
}

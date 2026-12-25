package uk.co.telemedicine.api.web;

import org.springframework.http.HttpStatus;

/** Ends a request with one of the problems in the contract. The title is shown to the client. */
public class ProblemException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    private ProblemException(HttpStatus status, String code, String title) {
        super(title);
        this.status = status;
        this.code = code;
    }

    public static ProblemException notSignedIn() {
        return new ProblemException(HttpStatus.UNAUTHORIZED, "not_signed_in", "Please sign in");
    }

    public static ProblemException notAllowed() {
        return new ProblemException(HttpStatus.FORBIDDEN, "not_allowed", "You are not allowed to do this");
    }

    public static ProblemException notFound() {
        return new ProblemException(HttpStatus.NOT_FOUND, "not_found", "Not found");
    }

    public static ProblemException invalidRequest(String title) {
        return new ProblemException(HttpStatus.BAD_REQUEST, "invalid_request", title);
    }

    public static ProblemException slotTaken() {
        return new ProblemException(HttpStatus.CONFLICT, "slot_taken", "That time has been taken");
    }

    public static ProblemException changedElsewhere() {
        return new ProblemException(HttpStatus.CONFLICT, "changed_elsewhere", "This was changed somewhere else");
    }

    public static ProblemException wrongState(String title) {
        return new ProblemException(HttpStatus.CONFLICT, "wrong_state", title);
    }

    public static ProblemException unavailable(String title) {
        return new ProblemException(HttpStatus.SERVICE_UNAVAILABLE, "unavailable", title);
    }

    HttpStatus status() {
        return status;
    }

    public String code() {
        return code;
    }
}

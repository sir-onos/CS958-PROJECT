package uk.co.telemedicine.api.identity;

import java.util.Optional;

/**
 * Turns the token on a request into a session. The chosen sign-in provider will implement this.
 *
 * <p>Nothing in the application implements it yet, so every request is refused. The stand-in for local
 * development is in the test sources, which are not packaged.
 */
public interface SessionVerifier {
    /** Empty if the token is unknown, expired or not genuine. */
    Optional<SignedInSession> verify(String token);
}

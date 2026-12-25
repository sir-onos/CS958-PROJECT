package uk.co.telemedicine.api.identity;

import java.util.UUID;

/**
 * Who is signed in, and in which capacity. A session is for work or for the person's own care, never
 * both, so a doctor who is also a patient cannot reach their own record through their work.
 */
public sealed interface SignedInSession permits ClinicSession, PatientSession {
    UUID personId();
}

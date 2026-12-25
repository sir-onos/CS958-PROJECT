-- Says why access was refused, so that a reviewer can tell a locked clinic from a missing permission.
ALTER TABLE audit.audit_event ADD COLUMN refusal_reason text
    CONSTRAINT audit_event_reason_only_when_refused
        CHECK ((refusal_reason IS NOT NULL) = (outcome = 'refused'));

GRANT INSERT (refusal_reason) ON audit.audit_event TO app_runtime;

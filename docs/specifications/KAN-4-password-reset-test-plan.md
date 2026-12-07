# Test Plan: KAN-4 — Reset a forgotten password via email

**Feature:** Secure email-based password reset for registered users  
**Source:** [Jira KAN-4](https://doneugeniu.atlassian.net/browse/KAN-4)  
**Generated:** 2026-11-12  
**Design status:** Ready for review; execution prerequisites are blocked

## 1. Test Basis

KAN-4 lets a registered user request a time-limited, single-use email link,
choose a policy-compliant replacement password, and regain account access. This
design separates frontend presentation, backend rules, integrated email delivery,
session lifecycle, and security controls so each outcome can be tested at the
lowest adequate layer.

No test was implemented or executed. The repository has no approved
non-production authentication target, disposable identity/mailbox, verified reset
contract, maintained fixture-backed frontend, controllable clock, or authorized
audit/storage access.

### Sources reviewed

| Ref    | Source / location                                           | What it confirms                                                                 | Limitations                                                                          |
| ------ | ----------------------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| SRC-01 | [Jira KAN-4](https://doneugeniu.atlassian.net/browse/KAN-4) | User story, eight acceptance criteria, and three implementation notes            | No designs, API contract, copy/locale details, token format, or exact boundary rules |
| SRC-02 | `AGENTS.md`, `web/AGENTS.md`                                | Safety, layer ownership, isolation, schema, execution, and reporting rules       | Repository policy, not product behavior                                              |
| SRC-03 | `docs/TEST_PLAN.md`, `docs/STATUS.md`, `docs/DECISIONS.md`  | Password reset is P1; authentication execution and fixture-backed UI are blocked | Current-state evidence only                                                          |
| SRC-04 | `docs/TEST_CASES.md`, `docs/ARCHITECTURE.md`                | Case conventions, `WEB-013` reset group, and repository boundaries               | No existing password-reset coverage or verified selectors/contracts                  |

The Jira issue had no comments, attachments, subtasks, or linked work when
reviewed on 2026-11-12.

### Requirements

| Ref    | Requirement summary                                                                             | Status / ambiguity                                                                                                    |
| ------ | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| AC-01  | A **Forgot Password?** link is visible on the login page.                                       | Confirmed; destination, accessible name, locale copy, and design are unknown                                          |
| AC-02  | A registered email receives a reset link within 2 minutes.                                      | Confirmed; timing start/end and mail contract are unknown                                                             |
| AC-03  | An unregistered email receives a generic success response without disclosing account existence. | Confirmed; exact response-equivalence rule is unknown                                                                 |
| AC-04  | The reset link expires after 60 minutes.                                                        | Confirmed; behavior at exactly 60:00 and clock skew are unknown                                                       |
| AC-05  | A reset link is single-use; reuse shows an **invalid or expired link** error.                   | Confirmed; localized copy and concurrent redemption are unspecified                                                   |
| AC-06  | A new password has at least 8 characters, one uppercase letter, and one number.                 | Confirmed minimum; maximum, allowed characters, whitespace, breached-password rules, and additional rules are unknown |
| AC-07  | A successful reset invalidates all active sessions for the user.                                | Confirmed; session types, refresh-token behavior, and invalidation latency are unknown                                |
| AC-08  | A successful reset redirects to login with a confirmation message.                              | Confirmed; exact route, copy, duration, and announcement behavior are unknown                                         |
| SEC-01 | Reset requests are limited to 3 per hour per email address.                                     | Confirmed implementation note; request-4 response, window model, normalization, and other dimensions are unknown      |
| SEC-02 | All reset attempts are logged for security auditing.                                            | Confirmed implementation note; attempt taxonomy, event fields, retention, and query interface are unknown             |
| SEC-03 | Reset tokens are stored as hashes, not plaintext.                                               | Confirmed implementation note; verifier design and storage interface are unknown                                      |

## 2. Test Plan

- **In scope:** Desktop-web reset presentation; request and redemption backend
  rules; controlled email delivery; password validation; token expiry, replay,
  and concurrency; session invalidation; rate limiting; audit evidence; and token
  handling at rest.
- **Out of scope:** Production execution, mobile behavior, registration, ordinary
  login beyond post-reset verification, external-provider deliverability,
  penetration testing, and unspecified password/hash design choices.
- **Approach and techniques:** Requirements-based testing; equivalence partitions
  and boundaries for passwords, time, and request count; token state transitions;
  concurrent redemption; API contracts; isolated Playwright UI; focused
  Playwright E2E; and authorized security inspection. UI tests use verified
  file-backed responses and no live backend.
- **Environment and test data:** Approved non-production deployment; disposable
  registered user with unique run ID; owned unregistered address; isolated mail
  sink with authoritative timestamps; at least two independent user sessions;
  deterministic clock/rate-limit control; and read-only audit/storage inspection.
  Redact passwords, raw tokens, email addresses, and session state from evidence.
- **Dependencies:** Approved oracles; verified routes, endpoints, contracts, and
  schemas; maintained fixture-backed frontend; email capture; seed/cleanup;
  session introspection; clock control; observability access; and named owners.
- **Regression:** Login navigation/feedback, authentication middleware, email
  notifications, shared password validation, token persistence, throttling, and
  audit logging. No existing automated reset coverage was found.
- **Entry criteria:** Build/source identified; open boundary decisions approved;
  non-production use authorized; disposable data and cleanup proven; API/mail
  contracts verified; clock/bucket isolation available; audit/storage access
  approved; cases reviewed; and redacted evidence location assigned.
- **Exit criteria:** Every acceptance criterion and High product risk has an
  executed result or accepted gap; approved P0/P1 cases are complete; no
  unresolved Critical or unaccepted High security defect remains; cleanup is
  verified; and the result manifest records build, platform, locale, run ID,
  source revision, evidence, and limitations.

### Risks

| ID   | Type      | Risk and consequence                                                       | Impact | Likelihood | Priority | Coverage / mitigation                  |
| ---- | --------- | -------------------------------------------------------------------------- | -----: | ---------: | -------- | -------------------------------------- |
| R-01 | Product   | Expired, replayed, or concurrently redeemed token enables account takeover |      3 |          2 | High     | KAN4-API-01, 02, 06                    |
| R-02 | Product   | Existing sessions survive reset and retain account access                  |      3 |          2 | High     | KAN4-API-05                            |
| R-03 | Product   | Response differences disclose registered email addresses                   |      3 |          2 | High     | KAN4-E2E-02, KAN4-EXP-01               |
| R-04 | Product   | Reset mail is missing, late, malformed, or sent to the wrong recipient     |      2 |          2 | Medium   | KAN4-E2E-01                            |
| R-05 | Product   | Password validation accepts weak or rejects approved boundary values       |      2 |          2 | Medium   | KAN4-API-03                            |
| R-06 | Product   | Rate-limit bypass permits email flooding or reset abuse                    |      3 |          2 | High     | KAN4-API-04, KAN4-EXP-01               |
| R-07 | Product   | Plaintext tokens/passwords in storage or telemetry expose credentials      |      3 |          2 | High     | KAN4-SEC-01, 02                        |
| R-08 | Execution | Shared clocks, mailboxes, users, or buckets make results nondeterministic  |      2 |          3 | High     | Unique data and isolated controls      |
| R-09 | Execution | Missing UI/API/mail/session/audit/storage access prevents observation      |      2 |          3 | High     | Enforce entry criteria; report blocked |

## 3. Test Cases

### KAN4-UI-01: Forgot-password entry point is available from login

| Field                          | Value                                                                                                                        |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| References                     | AC-01                                                                                                                        |
| Priority / category / platform | P1 / Functional, accessibility / Desktop web isolated UI                                                                     |
| Preconditions and data         | Maintained frontend test build; fail-closed fixture installed before navigation; verified routes and approved localized copy |
| Cleanup                        | None; confirm no unexpected backend traffic                                                                                  |
| Automation                     | Proposed Playwright `@ui @regression`; blocked until frontend, route, accessible name, and fixtures are verified             |

| Step | Action                                                | Expected result                                                              |
| ---: | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
|    1 | Open the verified login route in the approved locale. | Login is ready with a visible, keyboard-reachable forgot-password link.      |
|    2 | Activate the link.                                    | The verified reset-request view opens and focus/heading identifies the task. |
|    3 | Inspect the fixture traffic ledger.                   | No live or unexpected application-backend traffic occurred.                  |

### KAN4-E2E-01: Registered user receives a usable link within 2 minutes

| Field                          | Value                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| References                     | AC-02, R-04                                                                                                                        |
| Priority / category / platform | P1 / Functional, integration / Desktop web E2E and controlled mailbox                                                              |
| Preconditions and data         | Approved target; disposable registered user and clean owned mailbox; verified route/mail contract; authoritative request timestamp |
| Cleanup                        | Invalidate token, remove mail, reset only run-owned bucket, and retire/restore the disposable user                                 |
| Automation                     | Proposed Playwright E2E plus mail-sink API; blocked by environment, mailbox, contracts, and cleanup                                |

| Step | Action                                                                       | Expected result                                                                                  |
| ---: | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
|    1 | Submit the registered address and record the accepted-request time.          | A generic success response appears without token or account-sensitive detail.                    |
|    2 | Poll the run-owned mailbox until the 2-minute deadline without fixed sleeps. | Exactly one matching message arrives no later than 2 minutes after the authoritative start time. |
|    3 | Inspect the sanitized message and open its reset URL.                        | It targets only the controlled recipient and opens a valid password-reset task.                  |

### KAN4-E2E-02: Unregistered email does not disclose account existence

| Field                          | Value                                                                                                                                        |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| References                     | AC-03, R-03                                                                                                                                  |
| Priority / category / platform | P0 / Security, privacy / Desktop web E2E and controlled mailbox                                                                              |
| Preconditions and data         | Approved target; one disposable registered address and one owned address confirmed absent; clean mailboxes; approved generic-response oracle |
| Cleanup                        | Remove mail, invalidate issued token, reset only run-owned bucket, and retire/restore user                                                   |
| Automation                     | Proposed Playwright E2E plus mail-sink API; exact outward equivalence and timing tolerance require approval                                  |

| Step | Action                                                   | Expected result                                                                                      |
| ---: | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
|    1 | Submit the unregistered address.                         | Approved generic success appears with no existence signal.                                           |
|    2 | Submit the registered address under the same conditions. | Status, response shape, navigation, and approved copy are indistinguishable from step 1.             |
|    3 | Query both controlled mailboxes through the deadline.    | Only the registered mailbox receives a reset message.                                                |
|    4 | Compare approved, redacted response metadata.            | No status, header, body, or redirect difference reveals existence; timing is covered by KAN4-EXP-01. |

### KAN4-API-01: Token expiry enforces the 60-minute boundary

| Field                          | Value                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| References                     | AC-04, AC-05, R-01                                                                                                 |
| Priority / category / platform | P0 / Security, boundary, state transition / API or service integration                                             |
| Preconditions and data         | Verified issue/redemption contracts; disposable users; deterministic clock; approved exactly-60:00 and skew rule   |
| Cleanup                        | Invalidate tokens, restore clock/bucket, and retire/restore users                                                  |
| Automation                     | Proposed API integration; avoids a real 60-minute wait and is blocked until contracts and safe clock control exist |

| Step | Action                                                                                | Expected result                                                                |
| ---: | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
|    1 | Redeem token A just before the approved 60-minute boundary with a compliant password. | Token A is accepted and reset succeeds.                                        |
|    2 | Issue token B, advance beyond 60 minutes, and redeem it.                              | Token B is rejected as expired; credential/session state does not change.      |
|    3 | Inspect the client-safe error.                                                        | It follows the approved invalid/expired contract without token/account detail. |

### KAN4-API-02: A redeemed token cannot be reused

| Field                          | Value                                                                                          |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| References                     | AC-05, R-01                                                                                    |
| Priority / category / platform | P0 / Security, state transition / API or service integration                                   |
| Preconditions and data         | Verified contracts; disposable user; valid token; two distinct compliant replacement passwords |
| Cleanup                        | Invalidate tokens/sessions, reset bucket, and retire/restore user                              |
| Automation                     | Proposed API integration; blocked by contracts, environment, and cleanup                       |

| Step | Action                                           | Expected result                                                           |
| ---: | ------------------------------------------------ | ------------------------------------------------------------------------- |
|    1 | Redeem the token with compliant password A.      | Reset succeeds exactly once and A becomes current.                        |
|    2 | Redeem the same token with compliant password B. | Approved invalid/expired error appears; no credential or session changes. |
|    3 | Verify authentication through the approved API.  | A works and B does not, proving the rejected replay had no effect.        |

### KAN4-API-03: Password policy accepts the boundary and rejects each missing rule

| Field                          | Value                                                                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| References                     | AC-06, R-05                                                                                                                                        |
| Priority / category / platform | P1 / Validation, boundary, equivalence partition / API plus isolated UI feedback                                                                   |
| Preconditions and data         | Verified validation contract; fresh token/user per row; runtime-generated samples; confirmation that the valid sample satisfies all approved rules |
| Cleanup                        | Invalidate all token/session state, never retain sample passwords, reset buckets, and retire/restore users                                         |
| Automation                     | Proposed parameterized API cases plus focused Playwright UI feedback after fixtures are verified                                                   |

| Step | Action                                                                         | Expected result                                                                                      |
| ---: | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
|    1 | Use an approved 8-character sample containing uppercase and number.            | Accepted, subject to the complete approved password policy.                                          |
|    2 | With fresh tokens, try: 7 characters; 8+ with no uppercase; 8+ with no number. | Each row is rejected for its missing rule with no credential/session change.                         |
|    3 | Correct only the failing partition and resubmit each row with a fresh token.   | Corrected values are accepted, showing the specified boundary—not stale state—controlled the result. |

### KAN4-API-04: Fourth request in an hour is rate-limited per email

| Field                          | Value                                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| References                     | SEC-01, R-06                                                                                                                          |
| Priority / category / platform | P0 / Security, boundary, state transition / API integration                                                                           |
| Preconditions and data         | Approved request/rate-limit oracle; isolated bucket; disposable registered address; mail sink; deterministic clock; no prior requests |
| Cleanup                        | Invalidate tokens, remove mail, restore run-owned bucket/clock, and retire/restore user                                               |
| Automation                     | Proposed API integration with mailbox assertion; blocked until window, request-4 response, normalization, and controls are approved   |

| Step | Action                                                               | Expected result                                                                         |
| ---: | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
|    1 | Send three requests for the same address in one controlled hour.     | All three are accepted; no more than three valid reset deliveries are issued.           |
|    2 | Send request 4 in the same window.                                   | It is limited under the approved non-enumerating response and issues no reset delivery. |
|    3 | Send request 1 for another run-owned email.                          | It is not blocked by the first address's bucket.                                        |
|    4 | Advance beyond the approved hour window and retry the first address. | Request is accepted according to the approved window-reset rule.                        |

### KAN4-API-05: Reset invalidates every active user session

| Field                          | Value                                                                                                                                   |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| References                     | AC-07, R-02                                                                                                                             |
| Priority / category / platform | P0 / Security, session lifecycle / API integration with focused E2E                                                                     |
| Preconditions and data         | Disposable user; independent sessions for every supported type; valid reset token; verified protected read-only probe and auth contract |
| Cleanup                        | Revoke test sessions/tokens, reset bucket, and retire/restore user                                                                      |
| Automation                     | Proposed API integration plus one E2E wiring journey; blocked by session taxonomy, contracts, and account setup                         |

| Step | Action                                                           | Expected result                                                                  |
| ---: | ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
|    1 | Prove every old session can access the approved protected probe. | All test sessions are active before reset.                                       |
|    2 | Successfully reset the password.                                 | Credential changes and all old sessions are invalidated within approved latency. |
|    3 | Retry access and refresh with every old credential.              | Each is rejected and cannot regain access.                                       |
|    4 | Authenticate with old, then new password.                        | Old password fails; new password establishes a new session.                      |

### KAN4-E2E-03: Successful reset returns to login with confirmation

| Field                          | Value                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| References                     | AC-06, AC-08                                                                                                       |
| Priority / category / platform | P1 / Functional, accessibility / Desktop web E2E                                                                   |
| Preconditions and data         | Approved target; disposable user; fresh link from controlled setup; verified routes and approved confirmation copy |
| Cleanup                        | Revoke sessions/tokens, reset bucket, remove mail, and retire/restore user                                         |
| Automation                     | Proposed focused Playwright `@e2e @smoke`; blocked by environment, route/copy, mailbox, and cleanup                |

| Step | Action                                               | Expected result                                                     |
| ---: | ---------------------------------------------------- | ------------------------------------------------------------------- |
|    1 | Open the fresh link and submit a compliant password. | Reset succeeds once without exposing token/password in diagnostics. |
|    2 | Observe navigation and feedback.                     | Verified login page appears with the approved visible confirmation. |
|    3 | Inspect the approved focus/live-region behavior.     | Confirmation is perceivable under the accessibility design.         |

### KAN4-API-06: Concurrent redemption permits only one reset

| Field                          | Value                                                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| References                     | AC-05, R-01                                                                                                    |
| Priority / category / platform | P0 / Security, concurrency / API or service integration                                                        |
| Preconditions and data         | Disposable user; one valid token; two compliant passwords; barrier that releases two redemption calls together |
| Cleanup                        | Invalidate token/session state, reset bucket, and retire/restore user                                          |
| Automation                     | Proposed API concurrency test; sequential replay does not prove atomic consumption                             |

| Step | Action                                                           | Expected result                                                                            |
| ---: | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
|    1 | Redeem the same token concurrently with two different passwords. | Exactly one succeeds; the other receives the approved invalid/expired response.            |
|    2 | Verify final credential state.                                   | Only the winner works; loser and pre-reset password fail; one reset outcome was committed. |

### KAN4-SEC-01: Reset attempts create complete, redacted audit events

| Field                          | Value                                                                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| References                     | SEC-02, R-07                                                                                                                                          |
| Priority / category / platform | P0 / Security, auditability / Service integration and authorized observability                                                                        |
| Preconditions and data         | Approved event definition/query; unique correlation ID; disposable user; registered, unregistered, limited, expired, successful, and replay scenarios |
| Cleanup                        | Follow retention policy; invalidate token/session state; do not alter immutable audit history                                                         |
| Automation                     | Proposed integration/security test; blocked until attempt taxonomy, fields, retention, correlation, and access are defined                            |

| Step | Action                                                                        | Expected result                                                                                     |
| ---: | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
|    1 | Perform each approved request/redemption outcome with one run correlation ID. | Each action produces its independently expected functional outcome.                                 |
|    2 | Query the authorized audit view for that ID.                                  | Exactly the required event set exists with approved outcome, time, actor/context, and correlation.  |
|    3 | Inspect the approved redacted projection.                                     | No raw token, password, session credential, unnecessary personal data, or existence signal appears. |

### KAN4-SEC-02: Persisted reset token is not plaintext

| Field                          | Value                                                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| References                     | SEC-03, R-07                                                                                                                  |
| Priority / category / platform | P0 / Security, data protection / Service integration with authorized storage inspection                                       |
| Preconditions and data         | Approved non-production inspection; disposable user; raw token only in ephemeral memory; documented verifier design/redaction |
| Cleanup                        | Invalidate token, clean disposable account, and confirm raw-token evidence was never persisted                                |
| Automation                     | Proposed security integration or code-level verification; not a browser test and blocked by authorized access/design evidence |

| Step | Action                                                                     | Expected result                                                                                |
| ---: | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
|    1 | Request a reset and keep the raw token only in protected ephemeral memory. | Token is absent from test logs/reports.                                                        |
|    2 | Read its record through the approved inspection interface.                 | Stored verifier exists but is not equal to or reversibly encoded from the token.               |
|    3 | Apply the documented verification method.                                  | Valid token verifies; a minimally changed token does not.                                      |
|    4 | Inspect approved telemetry projections.                                    | Raw token and password are absent from logs, traces, errors, analytics, and audit projections. |

### Optional exploratory charters

| ID          | Mission / linked risk                                               | Focus and evidence to capture                                                                                                                                                                                                                                                |
| ----------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KAN4-EXP-01 | Find account-enumeration and reset-abuse side channels / R-03, R-06 | Compare registered/unregistered and pre/post-limit timing distributions, status, headers, body size, redirects, localization, repeated input, case/whitespace normalization, and delivery. Use approved rates and owned addresses; retain only aggregated redacted evidence. |

## 4. Automation Summary

| Case IDs               | Preferred / feasible layer              | Reuse, extend, or new | Rationale / limitation                                                   |
| ---------------------- | --------------------------------------- | --------------------- | ------------------------------------------------------------------------ |
| KAN4-UI-01             | Isolated Playwright UI / blocked        | New                   | Owns rendering/navigation; needs verified fixture-backed frontend        |
| KAN4-E2E-01, 02        | Playwright E2E plus mail sink / blocked | New                   | Integrated path proves delivery/non-delivery and outward non-enumeration |
| KAN4-API-01 through 04 | API/service integration / blocked       | New                   | Backend owns token, password, and throttling rules                       |
| KAN4-API-05            | API plus one E2E wiring case / blocked  | New                   | API proves all session types; browser proves selected wiring             |
| KAN4-E2E-03            | Focused Playwright E2E / blocked        | New                   | Critical successful journey; route/copy/data are unverified              |
| KAN4-API-06            | API concurrency integration / blocked   | New                   | Atomic token use cannot be established sequentially                      |
| KAN4-SEC-01, 02        | Security/service integration / blocked  | New                   | Requires authorized observability/storage and implementation contracts   |

All cases are proposed and not implemented. Product unit/component tests would
be ideal for isolated validator and token-service logic, but application source
is unavailable; API/service integration is the lowest feasible repository layer.

## 5. Traceability

| Requirement / risk | Case or charter IDs                   | Coverage | Gap / next action                                            |
| ------------------ | ------------------------------------- | -------- | ------------------------------------------------------------ |
| AC-01              | KAN4-UI-01                            | Covered  | Verify route, accessible name, locale copy, fixture contract |
| AC-02              | KAN4-E2E-01                           | Covered  | Approve mail sink and timing points                          |
| AC-03              | KAN4-E2E-02, KAN4-EXP-01              | Covered  | Approve response-equivalence/timing oracle                   |
| AC-04              | KAN4-API-01                           | Partial  | Decide exactly-60:00 behavior and skew                       |
| AC-05              | KAN4-API-02, KAN4-API-06              | Covered  | Verify error contract/concurrency harness                    |
| AC-06              | KAN4-API-03, KAN4-E2E-03              | Partial  | Approve complete password policy                             |
| AC-07              | KAN4-API-05                           | Partial  | Define all session/token types and latency                   |
| AC-08              | KAN4-E2E-03                           | Partial  | Approve route, copy, lifetime, accessibility                 |
| SEC-01             | KAN4-API-04, KAN4-EXP-01              | Partial  | Define window, request-4 response, normalization, reset      |
| SEC-02             | KAN4-SEC-01                           | Partial  | Define event taxonomy, fields, retention, query              |
| SEC-03             | KAN4-SEC-02                           | Covered  | Approve storage/code evidence path                           |
| R-01               | KAN4-API-01, 02, 06                   | Covered  | Execute after lifecycle controls exist                       |
| R-02               | KAN4-API-05                           | Partial  | Session taxonomy unknown                                     |
| R-03               | KAN4-E2E-02, KAN4-EXP-01              | Covered  | Timing charter needs security approval                       |
| R-04               | KAN4-E2E-01                           | Covered  | Mail contract unavailable                                    |
| R-05               | KAN4-API-03                           | Partial  | Full password policy unknown                                 |
| R-06               | KAN4-API-04, KAN4-EXP-01              | Partial  | Throttling semantics incomplete                              |
| R-07               | KAN4-SEC-01, 02                       | Covered  | Audit/storage access unavailable                             |
| R-08, R-09         | Entry criteria and case preconditions | Covered  | Provision isolated controls                                  |

## 6. Assumptions, Questions, Gaps, and Blockers

- **Assumptions:** KAN-4 applies to desktop web because it names a login page and
  the repository maps reset to `WEB-013`; the implementation notes are testable
  security requirements; delivery uses server/mail-sink timestamps; and execution
  will use approved non-production disposable data.
- **Open questions:** What are the verified routes, endpoints, schemas, Romanian
  copy, and accessibility behavior? When does the 2-minute timer start/end? Is a
  token valid at exactly 60:00? Does a new token revoke older unused tokens? What
  complete password policy applies? Which sessions/refresh tokens must be revoked,
  and how quickly? Is the rate window fixed/sliding, how are addresses normalized,
  and what is request 4's outward response? What counts as an audit attempt, and
  what verifier design is approved?
- **Coverage gaps:** Mobile is unspecified; exact boundary/copy/session behavior
  is partial; old-token behavior after a new request is unknown; provider-level
  deliverability is out of scope; and no existing automated coverage was found.
- **Execution blockers:** No approved non-production authentication target,
  disposable account/mailbox, verified endpoint/selector/schema, maintained
  fixture-backed frontend, deterministic clock/bucket control, session
  introspection, or authorized audit/storage access. All cases are **not run**.

> This document describes test design coverage only. No case is recorded as
> passed, failed, or automated without execution or repository evidence.

# Proposed QA skills

These are proposed contents for three repository-local skills. The corresponding
`SKILL.md` files are intentionally empty until these drafts are adopted. Empty
files are placeholders, not valid discoverable skills.

## implement-automated-tests/SKILL.md

```markdown
---
name: implement-automated-tests
description: Implement or update automated API, web UI, web E2E, or native mobile tests using this repository's existing Playwright TypeScript and Maestro framework. Use for turning approved cases or requirements into test code; not test-plan-only requests.
---

# Implement Automated Tests

Read applicable root and framework AGENTS.md instructions, docs/ARCHITECTURE.md,
docs/TEST_PLAN.md, and docs/STATUS.md. Inspect the relevant existing tests,
fixtures, helpers, schemas, configuration, and package scripts before editing.
Treat documented targets as unimplemented until verified in the repository.

## Establish scope and reuse

- Identify the source requirement, acceptance criteria or case IDs, expected
  business outcomes, target platform, execution authority, and data prerequisites.
- Separate approved expectations from observed behavior. Surface missing or
  conflicting expectations rather than encoding current behavior as correct.
- Choose the lowest adequate implemented layer: real API, isolated frontend UI,
  integrated web journey, or native mobile flow. Explain blocked prerequisites
  instead of substituting another layer and claiming equivalent coverage.
- Reuse established fixtures, POMs, clients, schemas, static data and subflows.
  Extend the existing framework only as needed for the requested coverage.

## Implement

- Verify selectors, endpoints and payloads from existing verified abstractions,
  contracts, or authorized inspection. Use Playwright MCP for web discovery and
  Maestro MCP for native discovery when it materially improves correctness.
- Keep web API/UI/E2E traffic boundaries intact. Use the canonical fixture entry,
  shared Zod schemas and validated environment configuration. Do not add competing
  framework entry points or weaken contracts to accept a failure.
- Give each case stable traceability, independent data/lifecycle, meaningful
  assertions, feature metadata, and exactly one smoke/regression classification.
- Keep native helpers compatible with Maestro. Verify app identifiers and build
  independently per platform. Never infer iOS support from Android success.
- Preserve project execution gates, isolation and cleanup. An automation request
  does not authorize production writes, shared-account changes, resets, or secret
  disclosure. Implement safe portions and report any remaining execution blocker.

## Verify and deliver

Run relevant formatting, lint, type checks, schema/flow validation and affected
tests using the repository's Playwright Test or Maestro CLI runner. Discovery
through MCP is not an automated test result. Do not mask failures using retries,
forced actions, arbitrary sleeps, skipped assertions, or unapproved config changes.

Report changed files, requirement/case coverage, exact commands and observed
results, artifact locations, cleanup, and remaining gaps. Distinguish product,
test, environment and tool failures. Mark unexecuted coverage explicitly and
update maintained status/case records only when warranted by actual evidence.
```

## report-bug/SKILL.md

```markdown
---
name: report-bug
description: Investigate and draft evidence-based bug reports from test failures, manual observations, screenshots, or logs. Use when reporting or triaging a suspected defect; publish to Jira or GitHub only when explicitly requested.
---

# Report Bug

Follow applicable AGENTS.md and evidence/privacy rules. Read the supplied
requirements, case, failure artifacts and relevant implementation. Review linked
sources only through authorized tools; identify inaccessible evidence.

## Triage

- Separate product defects from automation, environment, test-data and tool
  failures. A crash in the runner before test actions is not a failed product case.
- Establish expected behavior from approved requirements/contracts. If no oracle
  exists, record an observation or clarification request instead of a confirmed
  product defect.
- Reproduce only when safe and within the user's scope. Record actual attempt
  counts and outcomes; stop before repeating externally visible side effects.
  A supplied screenshot is evidence of that observation, not proof of reproduction.
- Search the intended tracker for duplicates when connected access and project
  scope are available. State when duplicate checking was unavailable. Link related
  issues without inventing their status or treating similarities as proof.

## Draft the report

Include the following where supported, marking missing facts as unknown:

- Title naming the trigger and visible failure.
- Affected environment, build/version, platform/browser/device and app locale.
  Record system locale separately when relevant.
- Requirement/case references and preconditions, with sanitized test data.
- Minimal numbered reproduction steps.
- Expected result with its source; actual result with evidence.
- Frequency expressed as observed attempts, user impact, and workaround if verified.
- Proposed severity with rationale; leave priority provisional unless the team
  defines it or the user supplies it.
- Redacted evidence paths/links, scope limitations, cleanup and related issues.

Distinguish hypotheses from verified root causes. Do not include credentials,
tokens, raw authentication state, personal data, or sensitive screenshots.

## Publish only within scope

Default to a complete reviewable draft in the response or user-requested local
artifact. Do not create issues, comments, notifications, or send reports externally
unless the user explicitly requests that action and the destination is known.
When publication is authorized, use the connected tracker, follow its required
fields, avoid duplicates, and return the actual issue link. Report publication
failure honestly; never claim a draft was filed.
```

## execute-manual-tests/SKILL.md

```markdown
---
name: execute-manual-tests
description: Execute supplied manual test cases or a scoped exploratory charter through authorized browser, API, or native-device tools, recording step evidence and case results. Use for hands-on testing, not merely designing cases or running an automated suite.
---

# Execute Manual Tests

Follow applicable AGENTS.md, platform guidance, and project execution gates.
Read the supplied cases/charter, approved expected results and target environment.
Use existing case IDs. Do not silently invent cases or turn exploration into
formal acceptance coverage.

## Prepare

- Confirm target build, platform, app identifier where relevant, locale, account,
  data, preconditions and cleanup from available evidence. Ask only for missing
  details that block safe or meaningful execution; continue independent cases.
- Determine which actions are already authorized. Selecting this skill does not
  grant production-write, account-registration, messaging, purchase, profile-change,
  destructive-reset, or device-security privileges.
- Use Playwright MCP for browser inspection and Maestro MCP for native inspection
  when available. Use another authorized interaction tool only when it supports
  the required actions; disclose unavailable capabilities instead of inventing
  execution. Use the computer-use skill if native desktop control is needed.
- Reuse verified locators and helpers. Establish the actual initial state; do not
  rely on a shared device already being signed in. Keep device language and app
  language distinct. Never change system settings to manufacture coverage.

## Execute and record

For each case, record ID, target/build, preconditions, actual actions and observations,
expected-result source, timestamp and evidence references. Check each material
expected result; a click completing is not proof of business success.

Use these outcomes consistently:

- PASS: all required actions and expected outcomes were verified.
- FAIL: execution reached an expectation and evidence contradicts it.
- BLOCKED: a prerequisite, permission, environment or tool prevented completion.
- NOT RUN: execution was not attempted.

For partial execution, record the last completed step and the blocker; do not
report the case as passed. If expectations are ambiguous, record observations
and the unresolved oracle rather than guessing PASS or FAIL. Stop a case when
continuing would be unsafe or depend on a failed prerequisite; continue independent
cases. Keep retest attempts and original failures visible.

## Close out

Perform authorized cleanup only for owned test data and restore any explicitly
authorized temporary changes. Record cleanup failure separately. Store redacted
evidence under reports/web/ or reports/mobile/ and follow the project's execution
manifest requirements. Do not commit generated reports or authentication state.

Return a case-result table, totals, evidence paths, target/build details, defects,
blocked/not-run reasons, cleanup outcome and coverage gaps. Keep manual results
separate from automated results. Draft suspected bugs with reproducible evidence;
external issue creation requires explicit user instruction.
```

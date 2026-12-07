---
name: maestro-flows
description: Expert guidance on writing, running, and parallelizing Maestro YAML flows for cross-platform mobile E2E testing. Use when adding Maestro coverage, wiring Maestro to CI, or moving off Detox/Appium for smoke flows.
---

# Maestro Flows

## Instructions

[Maestro](https://docs.maestro.dev) is a YAML-based black-box E2E runner for Android, iOS, Flutter, and React Native. Use it for smoke and critical user journeys, with unit and integration tests for deeper coverage. Run flows on local devices or emulators, or on Maestro Cloud.

### 1. Project Layout

```
.maestro/
├── config.yaml               # workspace discovery and suite settings
├── _shared/                  # helpers called by runFlow
├── smoke/
│   ├── login.yaml
│   ├── checkout-happy.yaml
│   └── tabs-smoke.yaml
└── regression/
    ├── account-settings.yaml
    └── search-results.yaml
```

Honor the repository's existing workspace and runner; the examples below use `.maestro/`. Declare `smoke` or `regression` tags in each top-level flow header; directory names do not assign tags. Configure nested discovery while excluding helpers from standalone execution:

```yaml
# .maestro/config.yaml
flows:
  - smoke/**
  - regression/**
```

Put `onFlowStart` and `onFlowComplete` in individual flow headers above `---`, not in workspace `config.yaml`. Reuse setup and cleanup helpers through `runFlow`. Each test owns its data and cleanup; run external backend cleanup in a runner's `finally` block so failures do not leave test data behind.

### 2. A Minimal Flow

The reset in this example assumes a disposable test device/account. Follow existing state-preservation rules; reset only when the scenario needs it, and handle iOS Keychain state separately when relevant.

```yaml
# .maestro/smoke/login.yaml
appId: com.example.app
tags:
  - smoke
---
- launchApp:
    clearState: true
- assertVisible: 'Sign in'
- tapOn:
    id: 'emailField'
- inputText: '${EMAIL}'
- tapOn:
    id: 'passwordField'
- inputText: '${PASSWORD}'
- tapOn: 'Sign in'
- assertVisible:
    id: 'homeFeed'
```

### 3. Selector Policy

Prefer user-visible `text` for readable selectors. Use stable `id` for
icons, images, and tests spanning locales. Disambiguate targets with
relational selectors anchored to stable elements. Use deliberate regex
patterns for dynamic values. Add `enabled: true` when an action depends
on API completion or form validation. Never use coordinate-based locators.

### 4. Parameterizing Runs

Top-level `env` or CLI `-e` parameters feed `${VAR}` substitution:

```bash
maestro test -e EMAIL="e2e+$RUN_ID@example.com" \
  -e PASSWORD="$E2E_PASSWORD" .maestro/smoke/
```

Run shell or Node seeders before invoking Maestro, then pass their results as flow parameters. `runScript` executes JavaScript in Maestro's runtime, without Node APIs. Assign values directly, such as `output.email = value`, and read them later with `${output.email}`; printing a value does not assign it.

### 5. Composition: `runFlow`

Factor shared preconditions into sub-flows:

```yaml
# .maestro/_shared/login.yaml
appId: com.example.app
---
- launchApp: { clearState: true }
- tapOn: { id: 'emailField' }
- inputText: '${EMAIL}'
- tapOn: { id: 'passwordField' }
- inputText: '${PASSWORD}'
- tapOn: 'Sign in'
```

```yaml
# .maestro/smoke/cart.yaml
appId: com.example.app
tags: [smoke]
---
- runFlow: ../_shared/login.yaml
- tapOn: { id: 'cartTab' }
- assertVisible: { id: 'cartEmpty' }
```

### 6. Waits, Retries, Assertions

- Use the built-in default wait for `assertVisible` and `assertNotVisible`; do not add assertion timeouts.
- `extendedWaitUntil:` for long async operations (network post-login).
- Use `retry` only for small, safe-to-repeat command blocks with an explicit `maxRetries` (0–3). Do not wrap whole flows or non-idempotent actions in retries; investigate recurring failures instead of hiding them.

Avoid generic sleeps. If you find yourself adding `- sleep: 3000`, add an `extendedWaitUntil` on a visible element instead.

### 7. Platform Differences

Use `platform:` guards sparingly. Most flows run unmodified on Android and iOS. When platforms diverge:

```yaml
- runFlow:
    when:
      platform: android
    file: ../_shared/android_system_dialog.yaml
- runFlow:
    when:
      platform: ios
    file: ../_shared/ios_permission_dialog.yaml
```

Keep divergent steps at system-dialog boundaries; the app UI itself should be shared.

### 8. CI Integration

CI is inactive while this project is local and not hosted on GitHub. The commented guidance below is retained for future setup; CI policies in `Agent.md` do not require configuring or running CI now.

<!-- Future CI setup — inactive until the project is hosted on GitHub.

Run unit and integration checks on every PR. Run UI smoke and critical regression on the merge queue, with broader device coverage nightly. A small UI smoke check on PRs is optional when its duration and flake rate justify it; keep that decision consistent with `Agent.md`.

**GitHub Actions step after checkout, app build, and test-account provisioning:**

```yaml
- uses: mobile-dev-inc/action-maestro-cloud@v2.0.2
  with:
    api-key: ${{ secrets.MAESTRO_CLOUD_API_KEY }}
    project-id: ${{ vars.MAESTRO_CLOUD_PROJECT_ID }}
    app-file: app/build/outputs/apk/release/app-release.apk
    include-tags: smoke
    env: |
      EMAIL=${{ secrets.MAESTRO_TEST_EMAIL }}
      PASSWORD=${{ secrets.MAESTRO_TEST_PASSWORD }}
```

Pin a reviewed action release or commit and Maestro CLI version in CI. Supply a dedicated account per concurrent run; create and clean up owned data outside the upload step. Firebase's `gcloud firebase test android run --type instrumentation` executes test APKs and is not a Maestro YAML runner.

-->

For local execution, prefer the repository's existing runner. For direct CLI execution, supply the flow parameters and put `--device` before `test`. Retain JUnit reports and artifacts locally:

```bash
mkdir -p reports/maestro/local
maestro --device "$DEVICE_ID" test \
  -e EMAIL="$E2E_EMAIL" -e PASSWORD="$E2E_PASSWORD" \
  --include-tags smoke \
  --format junit --output reports/maestro/local/junit.xml \
  --test-output-dir reports/maestro/local/artifacts .maestro/
```

For Cloud runs, retain the run dashboard link and publish reports returned by the Cloud integration; local artifact paths do not collect remote device output.

### 9. Parallelization

- **Shard by flow file.** Maestro Cloud handles parallel execution automatically. For local parallel runs, partition flows across devices and use separate report directories per worker.
- **Isolate user data.** Each shard uses a different seeded account (`EMAIL=e2e+$RUN_ID-$SHARD@example.com`).
- **Cap concurrent writes** to shared backend resources; prefer per-user resources.

### 10. Failure Artifacts

Retain JUnit reports locally for every completed run, including failures. Retain available logs and screenshots on failure; configure Android logcat or iOS device-log collection in the runner when supported. Use `takeScreenshot` for explicit checkpoints and `startRecording`/`stopRecording` when video is useful; ordinary `maestro test` runs do not automatically record video. Coverage reports belong to the test layers that collect coverage, not automatically to black-box E2E runs. Record collection limitations and redact sensitive data before sharing artifacts.

<!-- Future CI artifact upload — inactive until CI is configured.

For the local CLI command above, upload reports and artifacts even when execution fails:

```yaml
- name: Upload Maestro reports and artifacts
  if: always()
  uses: actions/upload-artifact@v4
  with:
    name: maestro-${{ matrix.shard }}
    path: reports/maestro/
```

Use a unique artifact name per matrix shard; for an unsharded job, use a fixed name.

-->

Stop recordings and collect logs in teardown or the runner's `finally` block, including on test failure.

### 11. What Maestro Is Not Good At

- In-process assertions (Redux state, coroutine job counts) — use component tests.
- Very complex branching logic — YAML becomes unreadable; split into sub-flows or move to code-based (XCUITest, Espresso, Detox).
- Anything needing real biometrics, push certificates, or deep OS integration — use the platform framework.

### 12. Checklist

- [ ] The existing workspace has explicit nested discovery, flow tags, and helpers excluded from standalone execution.
- [ ] Shared steps are factored into `_shared/*.yaml` and invoked with `runFlow`.
- [ ] Concurrent runs own isolated accounts/data, with cleanup on success and failure.
- [ ] No raw `sleep`; waits are tied to visible elements or explicit conditions.
- [ ] Selectors follow the text/ID policy and never use coordinates.

<!-- Future CI checklist — inactive until CI is configured.
- [ ] CI runs unit/integration on PRs, UI smoke and critical regression on the merge queue, and broader device coverage nightly; PR UI smoke is optional.
-->

- [ ] JUnit reports are retained locally, with available failure artifacts and collection limitations recorded.

Official references: [discovery and tags](https://docs.maestro.dev/maestro-flows/workspace-management/test-discovery-and-tags), [hooks](https://docs.maestro.dev/maestro-flows/flow-control-and-logic/hooks), [retry](https://docs.maestro.dev/reference/commands-available/retry), [GitHub Actions](https://docs.maestro.dev/maestro-cloud/ci-cd-integration/github-actions), and [reports and artifacts](https://docs.maestro.dev/maestro-flows/workspace-management/test-reports-and-artifacts).

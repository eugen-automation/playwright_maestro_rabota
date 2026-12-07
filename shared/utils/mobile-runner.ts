import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { z } from 'zod';
import type { Environment } from '../config/env.schema.js';
import {
  requireRuntime,
  mobileProcessEnvironment,
} from '../config/load-env.js';
import { MOBILE_SETTINGS } from '../config/mobile-settings.js';
import { validateMobileWorkspace } from './mobile-workspace.js';

export const MobileOptionsSchema = z.strictObject({
  platform: z.literal('android'),
  suite: z.enum(['smoke', 'regression']).default('smoke'),
  account: z.boolean().default(false),
  flow: z
    .string()
    .regex(/^mobile\/flows\/[a-z0-9-]+\/[a-z0-9-]+\.yaml$/u)
    .optional(),
});
type Options = z.infer<typeof MobileOptionsSchema>;

export function assertAndroidUnlocked(policy: string): void {
  const showing = /^\s*showing=(true|false)\s*$/mu.exec(policy)?.[1];
  const restricted = /^\s*inputRestricted=(true|false)\s*$/mu.exec(policy)?.[1];
  if (showing !== 'false' || restricted !== 'false')
    throw new Error(
      'The Android device is locked or its keyguard state is unknown. Unlock it manually; the runner never enters credentials or dismisses a secure lock.',
    );
}

function tool(
  root: string,
  name: 'maestro' | 'adb' | 'git',
  args: string[],
  output: 'pipe' | 'inherit' = 'pipe',
  timeout: number = MOBILE_SETTINGS.timeouts.tooling,
  credentials?: Readonly<{ username: string; password: string }>,
): string {
  // .bat entry points require cmd on Windows. Arguments are generated or
  // validated, never arbitrary CLI passthrough. Credentials use child env only.
  if (args.some((value) => !/^[A-Za-z0-9_./:=,{}$-]+$/u.test(value)))
    throw new Error(
      'Unsupported character in generated mobile tooling argument.',
    );
  const windowsBatch = process.platform === 'win32' && name === 'maestro';
  const result = spawnSync(
    windowsBatch ? 'cmd.exe' : name,
    windowsBatch ? ['/d', '/q', '/c', 'maestro', ...args] : args,
    {
      cwd: root,
      env: {
        ...mobileProcessEnvironment(),
        ...(credentials
          ? {
              MAESTRO_USERNAME: credentials.username,
              MAESTRO_PASSWORD: credentials.password,
            }
          : {}),
      },
      encoding: 'utf8',
      stdio: output === 'inherit' && !credentials ? 'inherit' : 'pipe',
      timeout,
      windowsHide: true,
    },
  );
  if (credentials && output === 'inherit')
    console.log(
      redactMobileOutput(
        (result.stdout ?? '') + (result.stderr ?? ''),
        credentials,
      ),
    );
  if (result.error || result.status !== 0)
    throw new Error(
      `${name} failed or timed out (exit ${result.status ?? 'unavailable'}). Check tool installation and selected device; no failure was ignored.`,
    );
  return result.stdout?.trim() ?? '';
}

export function redactMobileOutput(
  value: string,
  credentials: Readonly<{ username: string; password: string }>,
): string {
  const secrets = [
    ...new Set(
      [credentials.username, credentials.password]
        .filter(Boolean)
        .flatMap((secret) => [
          secret,
          JSON.stringify(secret).slice(1, -1),
          encodeURIComponent(secret),
        ]),
    ),
  ].sort((a, b) => b.length - a.length);
  for (const secret of secrets) value = value.split(secret).join('[REDACTED]');
  return value;
}

function redactArtifacts(
  directory: string,
  credentials: Readonly<{ username: string; password: string }>,
): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) redactArtifacts(file, credentials);
    else if (/\.(?:json|log|xml|html|ya?ml|txt)$/u.test(entry.name))
      writeFileSync(
        file,
        redactMobileOutput(readFileSync(file, 'utf8'), credentials),
      );
  }
}

export function runMobile(
  root: string,
  environment: Environment,
  rawOptions: unknown,
): void {
  const options: Options = MobileOptionsSchema.parse(rawOptions);
  requireRuntime(environment, options.platform);
  const {
    androidAppId: appId,
    androidDeviceId: device,
    androidAppVersion: version,
  } = environment;
  if (!appId || !device || !version)
    throw new Error('Missing verified Android configuration.');
  const available = validateMobileWorkspace(root);
  const flows = available.filter(
    (flow) =>
      (options.flow
        ? flow.path === options.flow
        : flow.suite === options.suite) &&
      (options.account || !flow.authenticated),
  );
  const needsAccount = flows.some((flow) => flow.authenticated);
  const credentials =
    needsAccount &&
    environment.testAccountUsername &&
    environment.testAccountPassword
      ? {
          username: environment.testAccountUsername,
          password: environment.testAccountPassword,
        }
      : undefined;
  if (needsAccount && !credentials)
    throw new Error(
      'Authenticated Android flows require the dedicated TEST_ACCOUNT_USERNAME and TEST_ACCOUNT_PASSWORD.',
    );
  if (!flows.length)
    throw new Error('No reviewed mobile flows match the requested selection.');
  if (flows.some(({ path }) => !MOBILE_SETTINGS.reviewedFlows.includes(path)))
    throw new Error(
      'Flow is not in the inspected mobile allowlist; tags alone cannot authorize execution.',
    );
  if (tool(root, 'maestro', ['--version']) !== MOBILE_SETTINGS.maestroVersion)
    throw new Error(
      `Use the verified Maestro ${MOBILE_SETTINGS.maestroVersion} version.`,
    );
  const devices = tool(root, 'adb', ['devices']).split(/\r?\n/u);
  if (
    !devices.some((line) => {
      const [serial, state] = line.trim().split(/\s+/u);
      return serial === device && state === 'device';
    })
  )
    throw new Error(
      'The configured Android device is absent, offline or unauthorized.',
    );
  const installed = tool(root, 'adb', [
    '-s',
    device,
    'shell',
    'pm',
    'path',
    appId,
  ]);
  if (!installed.startsWith('package:'))
    throw new Error('The configured app is not installed on this device.');
  const metadata = tool(root, 'adb', [
    '-s',
    device,
    'shell',
    'dumpsys',
    'package',
    appId,
  ]);
  const actualVersion = /^\s*versionName=(.+)$/mu.exec(metadata)?.[1]?.trim();
  if (actualVersion !== version)
    throw new Error(
      'Installed Android app version differs from the pinned build. Inspect the build before running.',
    );
  const deviceLocale = tool(root, 'adb', [
    '-s',
    device,
    'shell',
    'settings',
    'get',
    'system',
    'system_locales',
  ])
    .split(',')[0]
    ?.replace('_', '-');
  // The app can use Romanian independently of the Android system language.
  // Keep system locale as evidence; flow assertions verify the app's UI copy.
  tool(root, 'adb', [
    '-s',
    device,
    'shell',
    'input',
    'keyevent',
    'KEYCODE_WAKEUP',
  ]);
  assertAndroidUnlocked(
    tool(root, 'adb', ['-s', device, 'shell', 'dumpsys', 'window', 'policy']),
  );
  const runId = `${new Date().toISOString().replace(/[:.]/gu, '-')}-${randomUUID()}`;
  const output = `${MOBILE_SETTINGS.reportRoot}/${runId}`;
  mkdirSync(resolve(root, output), { recursive: true });
  const mobileRoot = resolve(root, MOBILE_SETTINGS.workspace);
  const sourceHashes = Object.fromEntries(
    readdirSync(mobileRoot, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && /\.(?:yaml|js)$/u.test(entry.name))
      .map((entry) => {
        const file = resolve(entry.parentPath, entry.name);
        return [
          file.slice(root.length).replaceAll('\\', '/'),
          createHash('sha256').update(readFileSync(file)).digest('hex'),
        ];
      }),
  );
  const deviceVersion = tool(root, 'adb', [
    '-s',
    device,
    'shell',
    'getprop',
    'ro.build.version.release',
  ]);
  writeFileSync(
    resolve(root, output, 'run.json'),
    JSON.stringify(
      {
        runId,
        sourceCommit: tool(root, 'git', ['rev-parse', 'HEAD']),
        workingTreeChanges:
          tool(root, 'git', ['status', '--porcelain']).length > 0,
        sourceHashes,
        platform: options.platform,
        appId,
        appVersion: version,
        androidVersion: deviceVersion,
        device,
        locale: environment.locale,
        deviceLocale,
        maestroVersion: MOBILE_SETTINGS.maestroVersion,
        flows: flows.map(({ path }) => path),
        result: 'started',
        cleanup: needsAccount
          ? 'Dedicated account login/logout; flow completion performs logout. Inspect artifacts on failure.'
          : 'App/device data preserved; no backend setup or writes.',
      },
      null,
      2,
    ),
  );
  console.log(`Mobile run reports: ${output}`);
  let failure: unknown;
  try {
    for (const flow of flows)
      tool(root, 'maestro', ['check-syntax', flow.path]);
    tool(root, 'adb', [
      '-s',
      device,
      'shell',
      'input',
      'keyevent',
      'KEYCODE_WAKEUP',
    ]);
    assertAndroidUnlocked(
      tool(root, 'adb', ['-s', device, 'shell', 'dumpsys', 'window', 'policy']),
    );
    tool(
      root,
      'maestro',
      [
        '--device',
        device,
        '--platform',
        options.platform,
        'test',
        '--config',
        MOBILE_SETTINGS.config,
        '--exclude-tags',
        MOBILE_SETTINGS.excludedTags.join(','),
        '--format',
        'junit',
        '--output',
        `${output}/junit.xml`,
        '--test-output-dir',
        `${output}/artifacts`,
        '--debug-output',
        `${output}/debug`,
        '-e',
        `APP_ID=${appId}`,
        ...flows.map(({ path }) => path),
      ],
      'inherit',
      MOBILE_SETTINGS.timeouts.run,
      credentials,
    );
    writeFileSync(
      resolve(root, output, 'result.json'),
      JSON.stringify({ result: 'passed', displaySetting: 'unchanged' }),
    );
  } catch (error) {
    writeFileSync(
      resolve(root, output, 'result.json'),
      JSON.stringify({ result: 'failed' }),
    );
    failure = error;
  } finally {
    if (credentials) {
      // A failed favorite cleanup must not prevent a separate logout attempt.
      // This is teardown, not a retry of a failed business scenario.
      try {
        tool(
          root,
          'maestro',
          [
            '--device',
            device,
            'test',
            '--format',
            'junit',
            '--output',
            `${output}/cleanup.xml`,
            '--test-output-dir',
            `${output}/cleanup-artifacts`,
            '--debug-output',
            `${output}/cleanup-debug`,
            '-e',
            `APP_ID=${appId}`,
            'mobile/subflows/logout.yaml',
          ],
          'inherit',
          180_000,
          credentials,
        );
        writeFileSync(
          resolve(root, output, 'cleanup.json'),
          JSON.stringify({
            result: 'passed',
            session: 'signed-out gate verified',
          }),
        );
      } catch (error) {
        writeFileSync(
          resolve(root, output, 'cleanup.json'),
          JSON.stringify({
            result: 'failed',
            session: 'unknown; inspect private artifacts',
          }),
        );
        writeFileSync(
          resolve(root, output, 'result.json'),
          JSON.stringify({
            result: 'failed',
            reason: 'Session cleanup failed',
          }),
        );
        failure ??= error;
      } finally {
        redactArtifacts(resolve(root, output), credentials);
      }
    }
  }
  if (failure) throw failure;
}

import { describe, test, expect, beforeEach, afterEach } from 'bun:test';
import { readFileSync, writeFileSync, copyFileSync, mkdtempSync, rmSync, mkdirSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { loadSettings, resetSettings, resolveSettingsFile, saveSettings } from '../../packages/server/src/settings';

const DEFAULT_FX = '/tmp/claude-code-review-unknown.json';
let settingsDir = '';

function cleanSettings() {
  if (settingsDir) rmSync(settingsDir, { recursive: true, force: true });
  settingsDir = mkdtempSync(resolve(tmpdir(), 'acr-settings-test-'));
  process.env.ACR_SETTINGS_DIR = settingsDir;
  process.env.ACR_PLATFORM = 'claude';
}

function settingsFile() {
  return resolveSettingsFile();
}

function writeSettings(data: unknown) {
  mkdirSync(settingsDir, { recursive: true });
  writeFileSync(settingsFile(), typeof data === 'string' ? data : JSON.stringify(data));
}

describe('loadSettings', () => {
  beforeEach(cleanSettings);
  afterEach(() => {
    if (settingsDir) rmSync(settingsDir, { recursive: true, force: true });
    delete process.env.ACR_SETTINGS_DIR;
    delete process.env.ACR_PLATFORM;
    settingsDir = '';
  });

  test('returns defaults when file does not exist', () => {
    const s = loadSettings();
    expect(s.autoCloseMs).toBe(0);
    expect(s.provider).toBe('claude');
    expect(s.chatModel).toBe('sonnet');
    expect(s.chatModelLabel).toBe('Claude Sonnet');
    expect(s.firstRunDone).toBe(false);
    expect(s.stopHookMode).toBe('disabled');
  });

  test('migrates legacy chatModel values to read-only runtime metadata', () => {
    writeSettings({ chatModel: 'claude-opus-4-7' });
    const s = loadSettings();
    expect(s.chatModel).toBe('sonnet');
    expect(s.autoCloseMs).toBe(0);
    expect(s.firstRunDone).toBe(false);
    expect(s.stopHookMode).toBe('disabled');
  });

  test('returns defaults when settings file has invalid JSON', () => {
    writeSettings('NOT_VALID_JSON');
    const s = loadSettings();
    expect(s.autoCloseMs).toBe(0);
    expect(s.chatModel).toBe('sonnet');
    expect(s.stopHookMode).toBe('disabled');
  });
});

describe('saveSettings', () => {
  beforeEach(cleanSettings);
  afterEach(() => {
    if (settingsDir) rmSync(settingsDir, { recursive: true, force: true });
    delete process.env.ACR_SETTINGS_DIR;
    delete process.env.ACR_PLATFORM;
    settingsDir = '';
  });

  test('persists only changed key; others remain at default', () => {
    saveSettings({ autoCloseMs: 5000 });
    const s = loadSettings();
    expect(s.chatModel).toBe('sonnet');
    expect(s.autoCloseMs).toBe(5000);
    expect(s.firstRunDone).toBe(false);
    expect(s.stopHookMode).toBe('disabled');
  });

  test('returns updated settings', () => {
    const result = saveSettings({ firstRunDone: true });
    expect(result.firstRunDone).toBe(true);
  });

  test('persists stop hook mode and defaults missing legacy values to disabled', () => {
    writeSettings({ autoCloseMs: 1000, firstRunDone: true });
    expect(loadSettings().stopHookMode).toBe('disabled');

    saveSettings({ stopHookMode: 'prompt' });
    expect(loadSettings().stopHookMode).toBe('prompt');
  });

  test('does not pin stopHookMode unless the user chose one', () => {
    saveSettings({ autoCloseMs: 5000, firstRunDone: true });
    expect('stopHookMode' in JSON.parse(readFileSync(settingsFile(), 'utf8'))).toBe(false);

    // First-run save sends no mode when the user kept the default.
    saveSettings({ autoCloseMs: 0, firstRunDone: true });
    expect('stopHookMode' in JSON.parse(readFileSync(settingsFile(), 'utf8'))).toBe(false);

    saveSettings({ stopHookMode: 'auto' });
    saveSettings({ autoCloseMs: 1000 });
    expect(JSON.parse(readFileSync(settingsFile(), 'utf8')).stopHookMode).toBe('auto');

    resetSettings();
    expect('stopHookMode' in JSON.parse(readFileSync(settingsFile(), 'utf8'))).toBe(false);
  });

  test('firstRunDone persists across load/save cycle', () => {
    saveSettings({ firstRunDone: true });
    expect(loadSettings().firstRunDone).toBe(true);
  });

  test('resetSettings resets user preferences while preserving onboarding state', () => {
    saveSettings({ autoCloseMs: 5000, firstRunDone: true, stopHookMode: 'auto' });
    const result = resetSettings();
    expect(result.autoCloseMs).toBe(0);
    expect(result.firstRunDone).toBe(true);
    expect(result.stopHookMode).toBe('disabled');
    expect(result.provider).toBe('claude');
    expect(loadSettings().autoCloseMs).toBe(0);
    expect(loadSettings().firstRunDone).toBe(true);
    expect(loadSettings().stopHookMode).toBe('disabled');
  });
});

describe('settings response shape', () => {
  beforeEach(() => {
    cleanSettings();
    copyFileSync('tests/fixtures/sample-review.json', DEFAULT_FX);
  });
  afterEach(() => {
    if (settingsDir) rmSync(settingsDir, { recursive: true, force: true });
    delete process.env.ACR_SETTINGS_DIR;
    delete process.env.ACR_PLATFORM;
    settingsDir = '';
    try { unlinkSync(DEFAULT_FX); } catch {}
  });

  test('loadSettings returns object with all required keys', () => {
    const s = loadSettings();
    expect('autoCloseMs' in s).toBe(true);
    expect('chatModel' in s).toBe(true);
    expect('chatModelLabel' in s).toBe(true);
    expect('platform' in s).toBe(true);
    expect('provider' in s).toBe(true);
    expect('providerLabel' in s).toBe(true);
    expect('modelRole' in s).toBe(true);
    expect('firstRunDone' in s).toBe(true);
    expect('stopHookMode' in s).toBe(true);
  });

  test('saveSettings ignores readonly chatModel patches', () => {
    const result = saveSettings({ chatModel: 'claude-haiku-4-5-20251001' });
    expect(result.chatModel).toBe('sonnet');
    expect(loadSettings().chatModel).toBe('sonnet');
  });

  test('saveSettings ignores invalid stopHookMode patches', () => {
    const result = saveSettings({ stopHookMode: 'invalid' as any });
    expect(result.stopHookMode).toBe('disabled');
    expect(loadSettings().stopHookMode).toBe('disabled');
  });
});

import type { Settings } from './api';

export type StopHookMode = Settings['stopHookMode'];

export const DEFAULT_STOP_HOOK_MODE: StopHookMode = 'disabled';

export const STOP_HOOK_MODES: Array<{ id: StopHookMode; title: string; sub: string }> = [
  {
    id: 'disabled',
    title: 'Only when I ask',
    sub: 'Reviews start only when you run /code-review. Nothing runs on its own.',
  },
  {
    id: 'prompt',
    title: 'Ask me after changes',
    sub: 'When the agent finishes a turn with code changes, it asks yes / no before it reviews.',
  },
  {
    id: 'auto',
    title: 'Review automatically',
    sub: 'When the agent finishes a turn with code changes, a fast review runs (3 minute budget).',
  },
];

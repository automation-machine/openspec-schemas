// Settings as committed at a commit, so a candidate or an uncommitted edit
// cannot change the rules that check it. A commit from before the move to
// Automa has them in the old folder, and a commit without either file uses the
// defaults.
import {configFrom, type Config} from './core.js';
import {fileAt} from './git-objects.js';

const settingsFile = '.automa/config.yaml';
const legacySettingsFile = '.cliewen-openspec/config.yaml';

export function settingsTextAt(root: string, commit: string): string {
  return fileAt(root, commit, settingsFile) ?? fileAt(root, commit, legacySettingsFile) ?? '{}\n';
}

export function settingsAt(root: string, commit: string): Config {
  return configFrom(root, settingsTextAt(root, commit));
}

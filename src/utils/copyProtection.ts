export interface TargetLike {
  tagName?: string;
  isContentEditable?: boolean;
}

export interface KeyEventLike {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);
const BLOCKED_MOD_KEYS = new Set(['c', 'x', 'a', 'u', 's', 'p']);
const EDITABLE_ALLOWED_KEYS = new Set(['c', 'x', 'a']);

export function isEditableTarget(target: TargetLike | null | undefined): boolean {
  if (!target) return false;
  if (target.isContentEditable) return true;
  const tag = (target.tagName ?? '').toUpperCase();
  return EDITABLE_TAGS.has(tag);
}

export function shouldBlockNonAdminInteraction(
  isAdmin: boolean,
  target: TargetLike | null | undefined
): boolean {
  if (isAdmin) return false;
  return !isEditableTarget(target);
}

export function shouldBlockCopyShortcut(
  event: KeyEventLike,
  isAdmin: boolean,
  target: TargetLike | null | undefined
): boolean {
  if (isAdmin) return false;
  const hasMod = Boolean(event.ctrlKey || event.metaKey);
  if (!hasMod || event.altKey) return false;

  const key = event.key.toLowerCase();
  if (!BLOCKED_MOD_KEYS.has(key)) return false;

  if (isEditableTarget(target) && EDITABLE_ALLOWED_KEYS.has(key)) {
    return false;
  }

  return true;
}

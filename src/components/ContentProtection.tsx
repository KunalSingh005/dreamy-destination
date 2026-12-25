import { useEffect, useRef } from 'react';
import {
  shouldBlockCopyShortcut,
  shouldBlockNonAdminInteraction,
} from '../utils/copyProtection';

interface ContentProtectionProps {
  isAdmin: boolean;
  onBlocked: () => void;
}

function resolveElement(target: EventTarget | null): Element | null {
  if (target instanceof Element) return target;
  if (target instanceof Node) return target.parentElement;
  return null;
}

function toTargetLike(target: EventTarget | null) {
  const el = resolveElement(target);
  if (!el) return null;
  const editableAncestor = el.closest('input, textarea, select, [contenteditable="true"]');
  if (editableAncestor) {
    return {
      tagName: editableAncestor.tagName,
      isContentEditable:
        editableAncestor instanceof HTMLElement && editableAncestor.isContentEditable,
    };
  }
  return {
    tagName: el.tagName,
    isContentEditable: el instanceof HTMLElement && el.isContentEditable,
  };
}

export function ContentProtection({ isAdmin, onBlocked }: ContentProtectionProps) {
  const lastNoticeRef = useRef(0);

  useEffect(() => {
    const body = document.body;
    body.classList.toggle('no-copy-mode', !isAdmin);

    if (isAdmin) {
      return () => {
        body.classList.remove('no-copy-mode');
      };
    }

    const notify = () => {
      const now = Date.now();
      if (now - lastNoticeRef.current > 2400) {
        lastNoticeRef.current = now;
        onBlocked();
      }
    };

    const handleClipboard = (event: ClipboardEvent) => {
      if (shouldBlockNonAdminInteraction(false, toTargetLike(event.target))) {
        event.preventDefault();
        notify();
      }
    };

    const handleSelectStart = (event: Event) => {
      if (shouldBlockNonAdminInteraction(false, toTargetLike(event.target))) {
        event.preventDefault();
      }
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (shouldBlockNonAdminInteraction(false, toTargetLike(event.target))) {
        event.preventDefault();
        notify();
      }
    };

    const handleDragStart = (event: DragEvent) => {
      if (shouldBlockNonAdminInteraction(false, toTargetLike(event.target))) {
        event.preventDefault();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (shouldBlockCopyShortcut(event, false, toTargetLike(event.target))) {
        event.preventDefault();
        notify();
      }
    };

    document.addEventListener('copy', handleClipboard);
    document.addEventListener('cut', handleClipboard);
    document.addEventListener('paste', handleClipboard);
    document.addEventListener('selectstart', handleSelectStart);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      body.classList.remove('no-copy-mode');
      document.removeEventListener('copy', handleClipboard);
      document.removeEventListener('cut', handleClipboard);
      document.removeEventListener('paste', handleClipboard);
      document.removeEventListener('selectstart', handleSelectStart);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAdmin, onBlocked]);

  return null;
}

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isEditableTarget,
  shouldBlockCopyShortcut,
  shouldBlockNonAdminInteraction,
} from './copyProtection.ts';

describe('copyProtection helpers', () => {
  it('identifies editable form elements and contentEditable targets', () => {
    assert.equal(isEditableTarget({ tagName: 'input' }), true);
    assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
    assert.equal(isEditableTarget({ tagName: 'SELECT' }), true);
    assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
    assert.equal(isEditableTarget({ tagName: 'P' }), false);
    assert.equal(isEditableTarget({ tagName: 'SECTION' }), false);
    assert.equal(isEditableTarget(null), false);
  });

  it('blocks non-admin interactions on site content but allows admins everywhere', () => {
    assert.equal(shouldBlockNonAdminInteraction(false, { tagName: 'P' }), true);
    assert.equal(shouldBlockNonAdminInteraction(false, { tagName: 'IMG' }), true);
    assert.equal(shouldBlockNonAdminInteraction(false, { tagName: 'INPUT' }), false);
    assert.equal(shouldBlockNonAdminInteraction(false, { tagName: 'TEXTAREA' }), false);
    assert.equal(shouldBlockNonAdminInteraction(true, { tagName: 'P' }), false);
    assert.equal(shouldBlockNonAdminInteraction(true, { tagName: 'IMG' }), false);
  });

  it('blocks copy/select/save/print/source shortcuts for non-admins outside inputs', () => {
    assert.equal(shouldBlockCopyShortcut({ key: 'c', ctrlKey: true }, false, { tagName: 'P' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'C', metaKey: true }, false, { tagName: 'DIV' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'x', ctrlKey: true }, false, { tagName: 'H1' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'a', ctrlKey: true }, false, { tagName: 'BODY' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'u', ctrlKey: true }, false, { tagName: 'BODY' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 's', ctrlKey: true }, false, { tagName: 'BODY' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'p', ctrlKey: true }, false, { tagName: 'BODY' }), true);
  });

  it('allows normal typing shortcuts in editable fields and all shortcuts for admins', () => {
    assert.equal(shouldBlockCopyShortcut({ key: 'c', ctrlKey: true }, false, { tagName: 'INPUT' }), false);
    assert.equal(shouldBlockCopyShortcut({ key: 'x', ctrlKey: true }, false, { tagName: 'TEXTAREA' }), false);
    assert.equal(shouldBlockCopyShortcut({ key: 'a', ctrlKey: true }, false, { tagName: 'INPUT' }), false);
    assert.equal(shouldBlockCopyShortcut({ key: 's', ctrlKey: true }, false, { tagName: 'INPUT' }), true);
    assert.equal(shouldBlockCopyShortcut({ key: 'c', ctrlKey: true }, true, { tagName: 'P' }), false);
    assert.equal(shouldBlockCopyShortcut({ key: 'u', ctrlKey: true }, true, { tagName: 'BODY' }), false);
    assert.equal(shouldBlockCopyShortcut({ key: 'c', altKey: true, ctrlKey: true }, false, { tagName: 'P' }), false);
  });
});

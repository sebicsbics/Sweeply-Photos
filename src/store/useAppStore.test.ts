import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import type { Asset } from 'expo-media-library';
import { useAppStore } from './useAppStore.ts';

const photo = (id: string) => ({ id, uri: `file:///${id}.jpg` }) as Asset;
const ids = (assets: Asset[]) => assets.map(a => a.id);
const store = () => useAppStore.getState();

beforeEach(() => {
  useAppStore.setState({ selectedAlbum: null, photosStack: [], executionList: [], undoStack: [] });
});

test('swipeLeft moves the photo to the delete list and undo restores it on top', () => {
  store().setPhotosStack([photo('a'), photo('b')]);
  store().swipeLeft(photo('a'));
  assert.deepEqual(ids(store().photosStack), ['b']);
  assert.deepEqual(ids(store().executionList), ['a']);

  store().undoLastAction();
  assert.deepEqual(ids(store().photosStack), ['a', 'b']);
  assert.deepEqual(store().executionList, []);
});

test('swiping a photo that is no longer in the deck is ignored (double tap during animation)', () => {
  store().setPhotosStack([photo('a'), photo('b')]);
  store().swipeLeft(photo('a'));
  store().swipeLeft(photo('a'));
  store().swipeRight(photo('a'));
  assert.deepEqual(ids(store().executionList), ['a']);
  assert.equal(store().undoStack.length, 1);
});

test('changing album clears undo history so photos from another album cannot come back', () => {
  store().setPhotosStack([photo('a')]);
  store().swipeRight(photo('a'));
  store().setSelectedAlbum('album-2');
  assert.equal(store().selectedAlbum, 'album-2');
  assert.deepEqual(store().undoStack, []);
});

test('reloading the album does not bring back photos already queued for deletion', () => {
  store().setPhotosStack([photo('a'), photo('b')]);
  store().swipeLeft(photo('a'));
  store().setPhotosStack([photo('a'), photo('b')]);
  assert.deepEqual(ids(store().photosStack), ['b']);

  store().swipeLeft(photo('a'));
  assert.deepEqual(ids(store().executionList), ['a']);
});

test('appending a page skips photos already in the deck or queued (duplicate/stale page)', () => {
  store().setPhotosStack([photo('a'), photo('b')]);
  store().swipeLeft(photo('a'));
  store().appendPhotosToStack([photo('a'), photo('b'), photo('c')]);
  assert.deepEqual(ids(store().photosStack), ['b', 'c']);
});

test('markDeleted purges deleted photos everywhere, including undo history', () => {
  store().setPhotosStack([photo('a'), photo('b'), photo('c')]);
  store().swipeLeft(photo('a'));
  store().swipeRight(photo('b'));
  store().markDeleted(['a']);

  assert.deepEqual(store().executionList, []);
  assert.deepEqual(ids(store().undoStack.map(u => u.asset)), ['b']);
  assert.deepEqual(ids(store().photosStack), ['c']);

  store().undoLastAction();
  assert.deepEqual(ids(store().photosStack), ['b', 'c']);
});

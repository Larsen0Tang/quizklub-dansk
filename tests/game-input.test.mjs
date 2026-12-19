import test from 'node:test';
import assert from 'node:assert/strict';
import {ignoreGameShortcut} from '../dist/keyboard.js';

function event(key, element='') {
 return {key,code:key===' '?'Space':'',target:{closest:selector=>element && selector.split(', ').includes(element) ? {} : null}};
}
test('focused buttons and links retain native Enter and Space without removing letter controls', () => {
 for (const control of ['button', 'a[href]', 'summary', '[role="button"]']) {
  assert.equal(ignoreGameShortcut(event('Enter',control)),true);
  assert.equal(ignoreGameShortcut(event(' ',control)),true);
  assert.equal(ignoreGameShortcut(event('a',control)),false);
 }
 assert.equal(ignoreGameShortcut(event('Enter')),false);
 assert.equal(ignoreGameShortcut(event(' ')),false);
});
test('editing and IME ignore gameplay shortcuts', () => {
 for (const control of ['input','select','textarea']) assert.equal(ignoreGameShortcut(event('a',control)),true);
 assert.equal(ignoreGameShortcut({...event('Enter'),isComposing:true}),true);
 assert.equal(ignoreGameShortcut({...event('a'),target:{isContentEditable:true}}),true);
 assert.equal(ignoreGameShortcut({...event('a'),defaultPrevented:true}),true);
});

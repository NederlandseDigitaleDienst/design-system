import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inReadingOrder } from '../custom-elements-manifest.config.mjs';

test('the manifest reads its files in one order, with base classes and mixins first', () => {
	const expected = ['src/forms/field-base.ts', 'src/utilities/label-mixin.ts', 'src/actions/button.ts', 'src/forms/field.ts'];
	assert.deepEqual(inReadingOrder(expected), expected);
	assert.deepEqual(inReadingOrder([...expected].reverse()), expected);
});

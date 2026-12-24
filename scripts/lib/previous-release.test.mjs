import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { previousRelease } from './previous-release.js';

describe('the release before a version', () => {
	it('is the highest one below it, whatever came out after it', () => {
		const versions = ['0.9.0', '0.33.0', '0.33.1', '0.34.0-beta.1', '0.34.0', '0.34.1', '0.33.2'];
		assert.equal(previousRelease(versions, '0.34.0'), '0.33.2', 'a patch that followed at once does not hide the minor');
		assert.equal(previousRelease(versions, '0.34.1'), '0.34.0');
		assert.equal(previousRelease(versions, '0.35.0'), '0.34.1', 'also before npm lists it');
		assert.equal(previousRelease(['0.1.0'], '0.1.0'), undefined);
		assert.throws(() => previousRelease(versions, 'null'));
	});
});

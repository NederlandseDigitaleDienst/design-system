import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatComparison } from './compare.js';

describe('what a comparison found, as text for under a pull request', () => {
	const page = (path, viewport, marks) => ({ path, viewport, identical: marks === 0, file: marks === 0 ? null : `${path.replaceAll('/', '_')}${viewport}.png`, marks });

	it('says so in one line when nothing differs', () => {
		const text = formatComparison([page('/', 'desktop', 0), page('/', 'mobile', 0)]);
		assert.equal(text, '## In beeld\n\n1 pagina voor en na de upgrade, op de breedte van een bureau en van een telefoon. Geen verschil gevonden.\n');
	});

	it('says "no difference" of what was compared only, and names what was not', () => {
		const text = formatComparison([
			page('/', 'desktop', 0),
			{ ...page('/', 'mobile', 0), missing: ['/app.js'] },
			{ ...page('/lang/', 'desktop', 0), cut: true, landed: ['/inloggen'] },
			{ path: '/weg/', only: 'before' },
			{ path: '/erbij/', only: 'after' },
		]);
		assert.match(text, /^2 pagina's [^\n]*Geen verschil gevonden op wat vergeleken is\.$/m);
		assert.match(text, /hier kan een verschil gemist zijn:\n\n- `\/` \(telefoon\), zonder `\/app\.js`/);
		assert.match(text, /het onderste deel is niet vergeleken:\n\n- `\/lang\/` \(bureau\)/);
		assert.match(text, /`\/lang\/` \(bureau\): `\/inloggen`/);
		assert.match(text, /Alleen in de versie van voor de upgrade:\n\n- `\/weg\/`/);
		assert.match(text, /Alleen in de versie van na de upgrade:\n\n- `\/erbij\/`/);
	});

	it('does not speak of a difference where no page could be opened', () => {
		const text = formatComparison([{ path: '/', viewport: 'desktop', error: 'HTTP 404' }]);
		assert.match(text, /geen enkele pagina vergeleken/);
		assert.doesNotMatch(text, /verschil/i);
	});

	it('does not call a page whole that still waited for an answer', () => {
		const text = formatComparison([{ ...page('/', 'desktop', 0), waiting: ['/updates'] }]);
		assert.match(text, /Geen verschil gevonden op wat vergeleken is\./);
		assert.match(text, /Had nog een verzoek openstaan[^\n]*:\n\n- `\/` \(bureau\): `\/updates`/);
		assert.doesNotMatch(text, /Niet helemaal geladen/);
	});

	it('writes a page as code, whatever its name holds', () => {
		const text = formatComparison([{ ...page('/a`b]<i>/', 'desktop', 2), file: 'a_b_i-desktop.png', missing: ['/x`y.js'] }]);
		assert.match(text, /^### `\/ab\]<i>\/` \(bureau/m);
		assert.match(text, /^!\[\/abi\/, voor en na\]\(\.\/a_b_i-desktop\.png\)$/m);
		assert.match(text, /zonder `\/xy\.js`/);
	});

	it('shows one image per page, the pages with most marks first, and lists the rest', () => {
		const results = [page('/', 'desktop', 0), page('/aanvraag/', 'mobile', 2), page('/aanvraag/', 'desktop', 2), page('/dossier/', 'mobile', 5), { path: '/weg/', viewport: 'desktop', error: 'Error: 404' }];
		const text = formatComparison(results, 2);
		assert.match(text, /3 pagina's voor en na[^\n]*3 van de 4 beelden verschillen; hier staan de pagina's waar het meeste verschilt\./);
		assert.deepEqual(text.match(/!\[[^\]]*\]\(([^)]*)\)/g), ['![/dossier/, voor en na](./_dossier_mobile.png)', '![/aanvraag/, voor en na](./_aanvraag_desktop.png)']);
		assert.match(text, /<summary>Verschilt ook \(1\)<\/summary>\n\n- `\/aanvraag\/` \(telefoon\): 2 verschillen/);
		assert.match(text, /Niet vergeleken:\n\n- `\/weg\/` \(bureau\): `Error: 404`/);
	});
});

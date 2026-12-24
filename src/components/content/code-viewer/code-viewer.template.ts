import { html, nothing, TemplateResult } from 'lit';
import type { NLDDCodeViewer } from './code-viewer.js';

export function codeViewerTemplate(component: NLDDCodeViewer): TemplateResult {
	// CodeMirror (read-only) mounts into and owns .code-viewer__codemirror; the
	// hidden <slot> stays the declarative content source and the copy source.
	// Render the copy button only when it can actually work (not no-copy, and a
	// secure context with a Clipboard API); otherwise it'd be a dead button.
	const summary = component._diffSummary;
	return html`<div class="code-viewer">${summary ? html`<div class="code-viewer__diff-summary">${summary}</div>` : nothing}<div class="code-viewer__codemirror"></div><slot @slotchange=${component._onSlotChange}></slot>${!component._canCopy ? nothing : html`
		<div class="code-viewer__actions">
			<div class="code-viewer__copy-button">
				${component._copy.renderButton()}
			</div>
			<div class="code-viewer__announcer"
				role="status"
				aria-live="polite"
			>${component._copy.announcement}</div>
		</div>
	`}</div>`;
}

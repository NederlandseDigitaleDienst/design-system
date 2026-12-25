import { html, TemplateResult } from 'lit';
import type { NLDDRichTextEditor } from './rich-text-editor.js';

export function richTextEditorTemplate(component: NLDDRichTextEditor): TemplateResult {
	// CodeMirror mounts into and owns .rich-text-editor; keep this element free of
	// Lit expressions so re-renders never touch the editor's own DOM. Its view
	// goes in after the slot; CSS puts the toolbar above it.
	return html`<div class="rich-text-editor"><slot name="toolbar" ?hidden=${!component._hasSlottedToolbar}></slot></div>`;
}

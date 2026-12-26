import { css } from 'lit';
import { inheritedTextReset } from '../../../utilities/shadow-resets.js';

export const radioButtonGroupStyles = css`
	:host {
		box-sizing: border-box;
	}


	/* # Host */

	:host {
		${inheritedTextReset}
		display: block;
	}

	:host([hidden]) {
		display: none;
	}


	/* # Block */

	.radio-button-group {
		display: flex;
		flex-direction: column;
	}
`;

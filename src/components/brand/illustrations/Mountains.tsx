import styles from './Mountains.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Mountains: two ink-outlined peaks with paper snow caps, an ochre sun and a
 * dotted trail. The Georgia / sanatorium / "into the wild" card motif.
 */
export function Mountains({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Sun */}
			<circle
				cx="74"
				cy="22"
				r="9"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<g fill="none" stroke="var(--illustration-ink)" strokeWidth="2" strokeLinecap="round">
				<path d="M87 22h4" />
				<path d="M83.2 32.2 86 34" />
				<path d="M74 35v4" />
				<path d="M64.8 32.2 62 34" />
				<path d="M61 22h-4" />
				<path d="M64.8 11.8 62 10" />
				<path d="M74 9V5" />
				<path d="M83.2 11.8 86 10" />
			</g>

			{/* Back peak */}
			<path
				d="M6 82 38 28l32 54z"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path
				d="M38 28 48 45l-5-4-5 6-4-6-5 4z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>

			{/* Front peak */}
			<path
				d="M38 82 66 40l26 42z"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path
				d="M66 40 74 53l-4-3-4 5-4-5-4 3z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>

			{/* Summit pennant */}
			<path
				d="M66 40v-9"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
			/>
			<path d="M66 31l8 2.6-8 2.6z" fill="var(--illustration-crimson)" />

			{/* Foothill + clouds */}
			<path
				d="M2 82c8-12 18-13 26 0"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M16 20c-4 0-6-2-5-5 1-2 4-3 6-1 1-3 6-4 8-1 2-1 5 1 4 3-1 2-4 4-7 4z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinejoin="round"
			/>

			{/* Dotted trail */}
			<path
				d="M12 74c18-4 30 2 46-6"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeDasharray="0.1 6"
				opacity="0.65"
			/>
			<path d="M12 74l-3 5 6-1z" fill="var(--illustration-crimson)" />
		</svg>
	);
}

export default Mountains;

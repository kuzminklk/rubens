import styles from './Ticket.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type TicketProps = IllustrationProps & {
	/** Stub code shown on the right; decorative Latin/number label. */
	code?: string;
};

/**
 * A ticket stub with a perforated tear line, dotted route and a mini stamp.
 * The brand name and decorative Latin labels are the only copy it carries.
 */
export function Ticket({className, title, code = '001'}: TicketProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 160 64"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<rect
				x="6"
				y="8"
				width="148"
				height="48"
				rx="3"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<path
				d="M112 8v48"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeDasharray="3 3"
			/>
			<path
				d="M112 8a4 4 0 0 0 0 8M112 56a4 4 0 0 1 0-8"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>

			{/* Left half: brand, route, read-out */}
			<text className={styles.brand} x="18" y="24" fill="var(--illustration-crimson)">
				РУБЕНС
			</text>
			<text className={styles.micro} x="18" y="33" fill="var(--illustration-ink)">
				ART OF TRAVEL
			</text>
			<path
				d="M18 42c10-4 20 2 30-1s20-3 28 0 16 2 22-1"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeDasharray="0.1 5"
			/>
			<circle
				cx="18"
				cy="42"
				r="2.4"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.2"
			/>
			<circle
				cx="98"
				cy="40.5"
				r="2.4"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.2"
			/>
			<path d="M18 50h92" stroke="var(--illustration-ink)" strokeWidth="1.2" opacity="0.35" />

			{/* Right stub: code, stamp, barcode */}
			<text className={styles.code} x="122" y="26" fill="var(--illustration-ink)">
				{code}
			</text>
			<circle
				cx="136"
				cy="31"
				r="9"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1.8"
			/>
			<circle
				cx="136"
				cy="31"
				r="6.5"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="0.9"
				strokeDasharray="1.4 2"
			/>
			<path
				d="M136 26.5 137 30 140.5 31 137 32 136 35.5 135 32 131.5 31 135 30Z"
				fill="var(--illustration-crimson)"
			/>
			<g stroke="var(--illustration-ink)" strokeWidth="1.6" strokeLinecap="round">
				<path d="M120 46v-5M124 46v-5M127 46v-5M131 46v-8M135 46v-5M139 46v-8M143 46v-5M147 46v-5" />
			</g>
			<path
				d="M118 50h34"
				stroke="var(--illustration-ochre)"
				strokeWidth="2.4"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export default Ticket;

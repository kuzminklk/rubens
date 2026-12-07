type IconProps = {
	className?: string;
};

/** Down arrow with a long stem, used by the hero scroll cue. Decorative. */
export default function ScrollCueIcon({className}: IconProps) {
	return (
		<svg
			className={className}
			width="10"
			height="34"
			viewBox="0 0 10 34"
			fill="none"
			aria-hidden="true"
			focusable="false"
		>
			<path
				d="M5 0v30M1 26.5 5 30.5l4-4"
				stroke="currentColor"
				strokeWidth="1.2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

type ArrowIconProps = {
	size?: number;
	className?: string;
	/** Direction of the arrow. `ne` is the default diagonal used across the site. */
	direction?: 'ne' | 'e' | 'up';
};

const ROTATION: Record<NonNullable<ArrowIconProps['direction']>, number> = {
	ne: 0,
	e: 45,
	up: -45,
};

/** Thin diagonal arrow used by buttons and links. Decorative. */
export default function ArrowIcon({size = 14, className, direction = 'ne'}: ArrowIconProps) {
	const rotation = ROTATION[direction];

	return (
		<svg
			className={className}
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
			focusable="false"
			style={rotation ? {transform: `rotate(${rotation}deg)`} : undefined}
		>
			<path
				d="M4 12L12 4M12 4H5.5M12 4v6.5"
				stroke="currentColor"
				strokeWidth="1.2"
				strokeLinecap="square"
			/>
		</svg>
	);
}

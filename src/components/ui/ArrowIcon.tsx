import {Icon} from '@/components/brand';
import styles from './ArrowIcon.module.css';

type ArrowIconProps = {
	size?: number;
	className?: string;
	/** Direction of the arrow. `ne` is the default diagonal used across the site. */
	direction?: 'ne' | 'e' | 'up';
};

/**
 * Backwards-compatible arrow wrapper over the shared brand `Icon` set.
 * Decorative: the surrounding link or button carries the accessible name.
 */
export default function ArrowIcon({size = 14, className, direction = 'ne'}: ArrowIconProps) {
	const name = direction === 'e' ? 'arrow-e' : 'arrow-ne';
	const classes = [direction === 'up' ? styles.up : '', className].filter(Boolean).join(' ');

	return <Icon name={name} size={size} className={classes || undefined} decorative />;
}

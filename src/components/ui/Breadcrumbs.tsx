import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import styles from './Breadcrumbs.module.css';

export type Crumb = {
	label: string;
	/** Omit for the current page. */
	href?: string;
};

type BreadcrumbsProps = {
	/** Trail after the home link; the last item is the current page. */
	items: Crumb[];
	className?: string;
};

/** Accessible breadcrumb trail: home link plus the supplied page trail. */
export default async function Breadcrumbs({items, className}: BreadcrumbsProps) {
	const [a11y, pages] = await Promise.all([
		getTranslations('a11y'),
		getTranslations('pages'),
	]);

	return (
		<nav
			className={className ? `${styles.nav} ${className}` : styles.nav}
			aria-label={a11y('breadcrumb')}
		>
			<ol className={styles.list} role="list">
				<li className={styles.item}>
					<Link href="/" className={styles.link}>
						{pages('home')}
					</Link>
					<span className={styles.separator} aria-hidden="true">
						/
					</span>
				</li>
				{items.map((item, index) => {
					const isCurrent = index === items.length - 1;
					return (
						<li key={`${item.label}-${index}`} className={styles.item}>
							{isCurrent || !item.href ? (
								<span className={styles.current} aria-current="page">
									{item.label}
								</span>
							) : (
								<Link href={item.href} className={styles.link}>
									{item.label}
								</Link>
							)}
							{!isCurrent ? (
								<span className={styles.separator} aria-hidden="true">
									/
								</span>
							) : null}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}

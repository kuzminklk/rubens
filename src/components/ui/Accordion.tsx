'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {toRoman} from './numerals';
import styles from './Accordion.module.css';

export type AccordionItem = {
	question: string;
	answer: string;
};

type AccordionProps = {
	items: AccordionItem[];
	/** Stable id prefix for aria-controls wiring; defaults to a generated id. */
	idPrefix?: string;
	/** Index of the row that starts open; `null` keeps everything closed. */
	defaultOpen?: number | null;
	className?: string;
};

/**
 * Accessible FAQ accordion: one row open at a time, animated height,
 * unique `aria-controls` ids and native button semantics.
 */
export default function Accordion({
	items,
	idPrefix,
	defaultOpen = null,
	className,
}: AccordionProps) {
	const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
	const base = idPrefix ?? `accordion-${reactId}`;
	const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen);
	const [heights, setHeights] = useState<Record<number, number>>({});
	const answerRefs = useRef<Array<HTMLDivElement | null>>([]);

	useEffect(() => {
		const measure = () => {
			if (openIndex === null) return;
			const element = answerRefs.current[openIndex];
			if (!element) return;
			const height = element.scrollHeight;
			setHeights((current) =>
				current[openIndex] === height ? current : {...current, [openIndex]: height},
			);
		};

		measure();
		window.addEventListener('resize', measure);
		return () => window.removeEventListener('resize', measure);
	}, [openIndex]);

	const toggle = (event: React.MouseEvent<HTMLButtonElement>, index: number) => {
		const isOpen = openIndex === index;
		if (!isOpen) {
			const element = answerRefs.current[index];
			if (element) {
				const height = element.scrollHeight;
				setHeights((current) =>
					current[index] === height ? current : {...current, [index]: height},
				);
			}
		}
		setOpenIndex(isOpen ? null : index);
	};

	return (
		<div className={className ? `${styles.root} ${className}` : styles.root}>
			{items.map((item, index) => {
				const isOpen = openIndex === index;
				const buttonId = `${base}-button-${index}`;
				const panelId = `${base}-panel-${index}`;

				return (
					<div
						key={`${base}-${index}`}
						className={styles.item}
						data-open={isOpen ? 'true' : 'false'}
					>
						<h3 className={styles.heading}>
							<button
								type="button"
								id={buttonId}
								className={styles.button}
								aria-expanded={isOpen}
								aria-controls={panelId}
								onClick={(event) => toggle(event, index)}
							>
								<span className={styles.number} aria-hidden="true">
									{toRoman(String(index + 1))}
								</span>
								<span className={styles.question}>{item.question}</span>
								<span className={styles.indicator} aria-hidden="true">
									<span className={styles.indicatorBar} />
									<span className={styles.indicatorBar} />
								</span>
							</button>
						</h3>
						<div
							id={panelId}
							role="region"
							aria-labelledby={buttonId}
							className={styles.panel}
							style={{maxHeight: isOpen ? `${heights[index] ?? 480}px` : '0px'}}
						>
							<div
								ref={(node) => {
									answerRefs.current[index] = node;
								}}
								className={styles.answer}
							>
								{item.answer}
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
}

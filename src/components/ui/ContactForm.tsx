'use client';

import {useId, useState, type FormEvent} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import {Icon} from '@/components/brand';
import styles from './ContactForm.module.css';

type FormStatus = 'idle' | 'copied' | 'error';

/**
 * Enquiry form that stays fully in the browser: it composes a formatted
 * request, opens the visitor's mail client via `mailto:` and can copy the
 * same text to the clipboard. Nothing is submitted to a server.
 */
export default function ContactForm() {
	const t = useTranslations('contactPage');
	const footer = useTranslations('footer');
	const fieldId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
	const [name, setName] = useState('');
	const [contact, setContact] = useState('');
	const [format, setFormat] = useState('');
	const [dates, setDates] = useState('');
	const [message, setMessage] = useState('');
	const [status, setStatus] = useState<FormStatus>('idle');

	const formatOptions = t.raw('formFormatOptions') as string[];

	const buildRequest = () => {
		const lines = [
			t('subject'),
			'',
			`${t('formName')}: ${name.trim() || '—'}`,
			`${t('formContact')}: ${contact.trim() || '—'}`,
			`${t('formFormat')}: ${format || '—'}`,
			`${t('formDates')}: ${dates.trim() || '—'}`,
			`${t('formMessage')}: ${message.trim() || '—'}`,
		];
		return lines.join('\n');
	};

	const openMailClient = () => {
		const body = buildRequest();
		const subject = t('subject');
		window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	};

	const copyRequest = async () => {
		const body = buildRequest();
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(body);
			} else {
				const helper = document.createElement('textarea');
				helper.value = body;
				helper.setAttribute('readonly', '');
				helper.style.position = 'fixed';
				helper.style.opacity = '0';
				document.body.appendChild(helper);
				helper.select();
				document.execCommand('copy');
				document.body.removeChild(helper);
			}
			setStatus('copied');
		} catch {
			setStatus('error');
		}
	};

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!name.trim() || !contact.trim()) {
			setStatus('error');
			return;
		}
		setStatus('idle');
		openMailClient();
	};

	return (
		<div className={styles.wrap}>
			<form
				className={styles.form}
				onSubmit={onSubmit}
				aria-describedby={`${fieldId}-intro`}
			>
				<p id={`${fieldId}-intro`} className={styles.intro}>
					{t('formIntro')}
				</p>

				<div className={styles.grid}>
					<div className="field">
						<label htmlFor={`${fieldId}-name`}>{t('formName')}</label>
						<input
							id={`${fieldId}-name`}
							name="name"
							type="text"
							autoComplete="name"
							required
							placeholder={t('formNamePlaceholder')}
							value={name}
							onChange={(event) => setName(event.target.value)}
						/>
					</div>

					<div className="field">
						<label htmlFor={`${fieldId}-contact`}>{t('formContact')}</label>
						<input
							id={`${fieldId}-contact`}
							name="contact"
							type="text"
							autoComplete="tel"
							required
							placeholder={t('formContactPlaceholder')}
							value={contact}
							onChange={(event) => setContact(event.target.value)}
						/>
					</div>

					<div className="field">
						<label htmlFor={`${fieldId}-format`}>{t('formFormat')}</label>
						<select
							id={`${fieldId}-format`}
							name="format"
							value={format}
							onChange={(event) => setFormat(event.target.value)}
						>
							<option value="">{t('formFormatPlaceholder')}</option>
							{formatOptions.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>
					</div>

					<div className="field">
						<label htmlFor={`${fieldId}-dates`}>{t('formDates')}</label>
						<input
							id={`${fieldId}-dates`}
							name="dates"
							type="text"
							placeholder={t('formDatesPlaceholder')}
							value={dates}
							onChange={(event) => setDates(event.target.value)}
						/>
					</div>

					<div className={`field ${styles.full}`}>
						<label htmlFor={`${fieldId}-message`}>{t('formMessage')}</label>
						<textarea
							id={`${fieldId}-message`}
							name="message"
							rows={4}
							placeholder={t('formMessagePlaceholder')}
							value={message}
							onChange={(event) => setMessage(event.target.value)}
						/>
					</div>
				</div>

				<div className={styles.actions}>
					<button type="submit" className="btn btn--solid">
						<Icon name="send" size={18} />
						{t('formSubmit')}
					</button>
					<button type="button" className="btn btn--ghost" onClick={copyRequest}>
						<Icon name="copy" size={18} />
						{t('formCopy')}
					</button>
				</div>

				<p className={styles.status} role="status" aria-live="polite">
					{status === 'copied' ? (
						<>
							<Icon name="check" size={16} className={styles.statusIcon} />
							{t('formCopied')}
						</>
					) : null}
					{status === 'error' ? t('formError') : null}
				</p>

				<p className={styles.privacy}>
					{t('formPrivacy')}{' '}
					<Link href="/privacy">{footer('privacyLink')}</Link>
				</p>
			</form>

			<div className={styles.alternative}>
				<p className={styles.alternativeLabel}>{t('formAlternative')}</p>
				<ul className={styles.alternativeList} role="list">
					<li>
						<a href={`tel:${site.phone}`} className={styles.alternativeLink}>
							{site.phoneDisplay}
						</a>
					</li>
					<li>
						<a href={`mailto:${site.email}`} className={styles.alternativeLink}>
							{site.email}
						</a>
					</li>
				</ul>
			</div>
		</div>
	);
}

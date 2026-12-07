/**
 * Shared UI barrel for the classical-gallery site.
 *
 * Server components: SectionHeading, PageHero, CtaBand, Breadcrumbs, MapCard,
 * JsonLd. Page/section plates come from `@/components/brand` (<Plate>).
 * Client components (`'use client'`): Reveal, Accordion, ContactForm,
 * LanguageSwitcher, MobileMenu.
 */
export {default as Accordion} from './Accordion';
export type {AccordionItem} from './Accordion';
export {default as ArrowIcon} from './ArrowIcon';
export {default as Breadcrumbs} from './Breadcrumbs';
export type {Crumb} from './Breadcrumbs';
export {default as ContactForm} from './ContactForm';
export {default as CtaBand} from './CtaBand';
export {default as JsonLd} from './JsonLd';
export {default as LanguageSwitcher} from './LanguageSwitcher';
export {default as MapCard} from './MapCard';
export {default as MobileMenu} from './MobileMenu';
export {default as PageHero} from './PageHero';
export {default as Reveal} from './Reveal';
export {default as SectionHeading} from './SectionHeading';
export {toRoman} from './numerals';

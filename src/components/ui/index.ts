/**
 * Shared UI barrel for the Rubens site.
 *
 * Server components: SectionHeading, PageHero, CtaBand, Breadcrumbs, MapCard,
 * ArtPlate, JsonLd.
 * Client components (`'use client'`): Reveal, Accordion, ContactForm,
 * LanguageSwitcher, MobileMenu.
 */
export {default as Accordion} from './Accordion';
export type {AccordionItem} from './Accordion';
export {default as ArrowIcon} from './ArrowIcon';
export {default as ArtPlate} from './ArtPlate';
export type {ArtName} from './ArtPlate';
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

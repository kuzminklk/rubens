/**
 * Brand layer — «The Classical Gallery» (v2) with the Portal logo system (v2.1).
 *
 *   import {RubensMark, Emblem, Icon, Plate, MuseumCaption, Fleuron, Grain} from '@/components/brand';
 *   import {ART} from '@/content/art';
 *
 * Lockups: <RubensMark layout="horizontal|stacked|wordmark|emblem"> (legacy
 * `lockup`/`seal` aliases still work). Mark-only: <Emblem>. Interface set:
 * <Icon name="phone" />. Gallery imagery: <Plate art={ART.turkey} />.
 */
export {RubensMark} from './RubensMark';
export type {RubensMarkLayout, RubensMarkSize, RubensMarkTone} from './RubensMark';
export {Emblem} from './Emblem';
export type {EmblemTone} from './Emblem';
export {Icon} from './Icon';
export type {IconName} from './Icon';
export {Plate, MuseumCaption} from './Plate';
export type {PlateVariant} from './Plate';
export {Fleuron} from './Fleuron';
export type {FleuronTone} from './Fleuron';
export {Grain} from './Grain';
export type {ArtId, Artwork} from '@/content/art';

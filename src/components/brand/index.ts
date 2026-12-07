/**
 * Brand illustration and decoration set — public surface for page sections.
 *
 * Every illustration is an original inline SVG (no ids, no external requests,
 * no fonts beyond the brand lockup/stamp/ticket labels) and is decorative by
 * default. Pass `title` only when the drawing itself carries meaning.
 *
 *   import {CompassSun, RouteLine, RubensMark} from '@/components/brand';
 */

export {RubensMark} from './RubensMark';
export type {RubensMarkLayout, RubensMarkSize, RubensMarkTone} from './RubensMark';
export {Grain} from './Grain';
export type {IllustrationProps} from './types';

/* Illustrations ---------------------------------------------------------- */
export {CompassSun} from './illustrations/CompassSun';
export {Suitcase} from './illustrations/Suitcase';
export {PlaneLoop} from './illustrations/PlaneLoop';
export {Postcard} from './illustrations/Postcard';
export {PassportStamp} from './illustrations/PassportStamp';
export {Bear} from './illustrations/Bear';
export {Deer} from './illustrations/Deer';
export {Bird} from './illustrations/Bird';
export {Mountains} from './illustrations/Mountains';
export {Sea} from './illustrations/Sea';
export {Bus} from './illustrations/Bus';
export {Camera} from './illustrations/Camera';
export {Castle} from './illustrations/Castle';
export {Pyramid} from './illustrations/Pyramid';
export {RouteLine} from './illustrations/RouteLine';

/* Decoration ------------------------------------------------------------- */
export {Postmark} from './decor/Postmark';
export {Ticket} from './decor/Ticket';
export {CircleFrame} from './decor/CircleFrame';
export {ArrowDoodle} from './decor/ArrowDoodle';
export {Sparkle} from './decor/Sparkle';
export type {SparkleTone} from './decor/Sparkle';

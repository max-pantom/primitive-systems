import { site } from '../config/site';
import { v } from '../tokens/theme';
import type { Decls, Node, PropMeta, Rule } from './types';

export const p = site.cssPrefix;
/** The seed hairline, drawn as an inset outline: pixel-snapped on every side, no layout impact. */
export const ringDecl: Decls = { outline: `${v('border-hairline')} solid ${v('color-ring')}`, 'outline-offset': `calc(-1 * ${v('border-hairline')})` };
export const noRing: Decls = { outline: 'none' };
/** Focus is the same hairline stroke as the seeds, only a little stronger. No outline rings. */
export const focus: Decls = { 'box-shadow': `0 0 0 ${v('border-focus')} ${v('color-ring-focus')}` };
/** Text fields: focus looks exactly like hover (same fill), no ring. */
export const fieldFocus: Decls = { background: v('color-control-strong') };
export const motion = `${v('motion-fast')} ${v('motion-ease')}`;
export const text = (size: 'sm' | 'md'): Decls => ({
  'font-family': v('type-family'), 'font-size': v(`type-size-${size}`), 'line-height': v(`type-line-${size}`), 'font-weight': v('type-weight'),
});
/** Seed control surface: 14/18 type, 8/12 padding, control fill, strong on hover. */
export const controlBase: Decls = {
  'box-sizing': 'border-box', 'padding-block': v('space-8'), 'padding-inline': v('space-12'), 'border-radius': v('radius-8'),
  border: 'none', background: v('color-control'), color: v('color-ink'), ...text('sm'),
};
export const lines = (s: unknown) => String(s).split('\n').map((l) => l.trim()).filter(Boolean);
export const n = (tag: string, cls: string[], children?: (Node | string)[], attrs?: Node['attrs']): Node => ({ tag, cls, attrs, children });
export type { Rule };

/** Prop declaration helpers. */
const q = (o: string[]) => o.map((x) => `'${x}'`).join(' | ');
export const P = {
  text: (name: string, def: string, description: string): PropMeta => ({ name, type: 'string', default: def, description, control: { kind: 'text' } }),
  area: (name: string, def: string, description: string, type = 'string'): PropMeta => ({ name, type, default: def, description, control: { kind: 'textarea' } }),
  bool: (name: string, def: boolean, description: string): PropMeta => ({ name, type: 'boolean', default: def, description, control: { kind: 'boolean' } }),
  select: (name: string, options: string[], def: string, description: string): PropMeta => ({ name, type: q(options), default: def, description, control: { kind: 'select', options } }),
};
/** Decls for an absolutely positioned overlay root that fills the viewport (and the docs preview). */
export const overlayBase: Decls = { position: 'fixed', inset: '0', display: 'flex', 'align-items': 'center', 'justify-content': 'center', 'z-index': '50', background: v('color-backdrop'), 'box-sizing': 'border-box', padding: v('space-24') };
export const hiddenRule = { sel: '[hidden]', decls: { display: 'none' } };

/** Invisible 32px hit area, centred on a control that is drawn smaller. Nothing visible changes. */
export const hitArea = {
  sel: '::after',
  decls: { content: "''", position: 'absolute', top: '50%', left: '50%', width: `max(100%, ${v('size-32')})`, height: `max(100%, ${v('size-32')})`, translate: '-50% -50%' } as Decls,
};
/** Controls drawn under 32px tall. */
export const SMALL_TARGETS = ['menu__item', 'disclosure__summary', 'check__box', 'switch', 'radio', 'segmented__item', 'togglegroup__item', 'toast__action', 'toast__close', 'alert__close', 'banner__action', 'banner__close', 'tag__close', 'rating__star', 'swatch', 'dtable__sort', 'colorpicker__hue', 'chart__key', 'breadcrumbs__link', 'navbar__brand', 'resize__handle'].map((c) => `${p}-${c}`);
/** Figures that change or line up in columns. */
export const TABULAR = ['pager__btn', 'table__cell', 'dtable__cell', 'number__input', 'otp__cell', 'stat__value', 'progress-ring__label', 'timer__time', 'cal__day', 'mcal__cell', 'segmented-progress__label'].map((c) => `${p}-${c}`);
/** <code> has a browser font of its own: give it the system mono. */
export const codeText = { sel: ' code', decls: { 'font-family': v('type-mono'), 'font-size': v('type-size-sm') } as Decls };

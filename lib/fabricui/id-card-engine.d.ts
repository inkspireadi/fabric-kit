// Types for id-card-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
/**
 * @param {HTMLElement} stage the element to draw in (the canvas fills it)
 * @param {{
 *   root?: HTMLElement,
 *   text?: Partial<typeof CARD_TEXT>,
 *   zoom?: boolean,
 *   entrance?: boolean,
 *   autoplay?: boolean,
 *   onReady?: () => void,
 * }} [opts] root: the component's root, which gets the state attributes
 *   (data-ready, data-hint="show|gone", data-grab, data-grabbing).
 *   entrance (default true): it drops in on its strap; false, it's simply hanging there.
 *   autoplay (default false): it plays on its own, like a product video: a light breeze, a slow
 *   turn now and then, and the camera pushing in on the weave and back out. It doesn't take the
 *   pointer (no grabbing; with zoom on, the wheel still zooms).
 */
export function createIdCard(stage: HTMLElement, opts?: {
    root?: HTMLElement;
    text?: Partial<typeof CARD_TEXT>;
    zoom?: boolean;
    entrance?: boolean;
    autoplay?: boolean;
    onReady?: () => void;
}): {
    setText: (next: any) => void;
    setZoom: (v: any) => void;
    destroy: () => void;
    readonly ready: boolean;
};
export { CARD_TEXT };
import { CARD_TEXT } from './id-card-textures';

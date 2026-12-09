// Types for id-card-textures.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
/**
 * The card's textures, baked in one go (it blocks for a moment: about 0.2 s at 1024 wide, 0.9 s at 2048).
 * @param {number} W
 * @param {number} H
 * @param {{ text?: Partial<typeof CARD_TEXT>, family?: string }} [opts]
 */
export function buildCardTextures(W: number, H: number, opts?: {
    text?: Partial<typeof CARD_TEXT>;
    family?: string;
}): any;
/**
 * The same, baked a few milliseconds at a time between frames, so the page never stalls.
 * Resolves to null if `isCancelled()` turns true on the way.
 */
export function buildCardTexturesSliced(W: any, H: any, opts: any, isCancelled?: () => boolean): Promise<any>;
/** The strap's, a few milliseconds at a time. */
export function buildStrapTexturesSliced(isCancelled?: () => boolean): Promise<any>;
/**
 * Hand the main thread back for a moment (input, a frame) and carry on: a MessageChannel
 * message, which unlike setTimeout(0) isn't held back 4 ms each time.
 */
export function yieldToPage(): Promise<any>;
export function buildStrapTextures(): any;
export namespace CARD_TEXT {
    let org: string;
    let year: string;
    let name: string;
    let role: string;
    let member: string;
    let access: string;
}

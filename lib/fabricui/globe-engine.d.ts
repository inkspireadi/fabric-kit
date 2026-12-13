// Types for globe-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
/** @typedef {{ code: string, name: string, lat: number, lng: number }} Country */
export class GlobeDial {
    /** Every country, A to Z. */
    static COUNTRIES: Country[];
    /**
     * @param {HTMLElement} root  the globe's root, holding `canvas.glb-canvas`, `.glb-dial` (role="listbox", with `.glb-opt` spans) and `.glb-bracket`s
     * @param {{ countries?: Country[], value?: string, sound?: boolean, layout?: "side" | "dome", onChange?: (code: string) => void }} [options]
     *   countries: what's on the dial, in order (all of them by default) · value: the ISO code it starts on ·
     *   sound: a tick per country and a knock as it settles · layout: the dial down the globe's side, or over
     *   the top of a half globe · onChange: it came to rest on a different country
     */
    constructor(root: HTMLElement, { countries, value, sound, layout, onChange }?: {
        countries?: Country[];
        value?: string;
        sound?: boolean;
        layout?: "side" | "dome";
        onChange?: (code: string) => void;
    });
    root: HTMLElement;
    dome: boolean;
    tip: number;
    cv: HTMLCanvasElement;
    g: CanvasRenderingContext2D;
    dial: HTMLElement;
    opts: HTMLElement[];
    open: HTMLElement;
    close: HTMLElement;
    reduce: MediaQueryList;
    sound: DialSound;
    onChange: (code: string) => void;
    list: {
        cell: number;
        code: string;
        name: string;
        lat: number;
        lng: number;
    }[];
    p: number;
    v: number;
    target: number;
    speed: number;
    yaw: number;
    yv: number;
    pitch: number;
    pv: number;
    spin: number;
    sv: number;
    hl: number;
    wave: number;
    settled: boolean;
    chosen: string;
    cur: number;
    drag: {
        y: number;
        p: number;
        t: number;
        last: number;
        moved: boolean;
        opt: Element;
        id: number;
    };
    lastWheel: number;
    typed: string;
    typedAt: number;
    raf: number;
    last: number;
    frame(now: any): void;
    ro: ResizeObserver;
    themes: MutationObserver;
    colours: {
        ink: any;
        accent: any;
        light: boolean;
    };
    widths: any;
    /** The ISO code it's resting on. */
    get value(): string;
    /** @param {{ sound?: boolean }} o */
    set({ sound }: {
        sound?: boolean;
    }): void;
    /** Turn to the country with this ISO code (the short way round the dial). */
    select(code: any): void;
    destroy(): void;
    dead: boolean;
    jump: any;
    w: number;
    h: number;
    d: number;
    dots: {
        n: any;
        X: Float32Array<any>;
        Y: Float32Array<any>;
        Z: Float32Array<any>;
        T: Float32Array<any>;
        L: Uint8Array<any>;
    };
    sizes: Uint16Array<ArrayBuffer>;
    dot: number;
    spots: any;
    G: number;
    fs: number;
    gx: number;
    gy: number;
    py: number;
    R: number;
    item: number;
    dth: number;
    reach: number;
    loop: number;
    #private;
}
export type Country = {
    code: string;
    name: string;
    lat: number;
    lng: number;
};
/**
 * The dial's sound, synthesized: a tiny tick as each country passes, a soft knock when it settles.
 * Browsers only let sound start after the visitor clicks, taps or types somewhere on the page (scrolling
 * doesn't count), so it listens for the first of those anywhere, not just on the globe: a visitor who
 * only ever scrolls the dial still hears it once they've clicked anything at all.
 */
declare class DialSound {
    ctx: any;
    lastTick: number;
    unlock: () => void;
    out: any;
    noise: any;
    /** Called on any gesture (and as the dial turns): starts the sound, or starts it again (Safari pauses it, "interrupted"). */
    wake(): void;
    tick(): void;
    settle(): void;
    close(): void;
    #private;
}
export {};

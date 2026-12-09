// Types for signature-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
export class SignatureEngine {
    static MIN: number;
    static MAX: number;
    static EFFECTS: string[];
    /**
     * @param {HTMLElement} root  the component (holds .sig__pad)
     * @param {{ onChange?: (signed: boolean) => void }} [options]
     */
    constructor(root: HTMLElement, { onChange }?: {
        onChange?: (signed: boolean) => void;
    });
    root: HTMLElement;
    pad: Element;
    onChange: (signed: boolean) => void;
    strokes: any[];
    cur: {
        x: number;
        y: number;
        t: any;
        w: number;
        pr: any;
    }[];
    busy: boolean;
    reduce: MediaQueryList;
    ink: HTMLCanvasElement;
    g: CanvasRenderingContext2D;
    ro: ResizeObserver;
    themes: MutationObserver;
    rgb: any;
    get isEmpty(): boolean;
    /** The ink, as an image (transparent around it). */
    toDataURL(type?: string): string;
    destroy(): void;
    dead: boolean;
    W: number;
    H: number;
    dpr: number;
    pid: number;
    raf: number;
    /**
     * Draws strokes in as if being signed (points in css px, each { x, y, w? });
     * resolves when they're all down.
     */
    write(strokes: any, { duration }?: {}): Promise<void>;
    /** Erases the signature with an effect; resolves once it's gone. */
    erase(effect?: string): Promise<void>;
    clothCanvas: HTMLCanvasElement;
    cloth: ClothSheet;
    #private;
}
import { ClothSheet } from "./cloth-sheet";

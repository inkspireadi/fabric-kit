// Types for pull-refresh-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
export class PullToRefresh {
    static HZ: number;
    static F: number;
    static MAX: number;
    static HOLD: number;
    static CELL: number;
    static DITHER: number;
    /** How far it's pulled for a drag of D px: all of it at first, less and less after. */
    static rubber(D: any): number;
    static unrubber(P: any): number;
    /**
     * @param {HTMLElement} root
     * @param {{ onRefresh?: () => (Promise<unknown> | void), threshold?: number, labels?: { pull?: string, release?: string, refreshing?: string, done?: string }, haptics?: boolean }} [options]
     */
    constructor(root: HTMLElement, { onRefresh, threshold, labels, haptics }?: {
        onRefresh?: () => (Promise<unknown> | void);
        threshold?: number;
        labels?: {
            pull?: string;
            release?: string;
            refreshing?: string;
            done?: string;
        };
        haptics?: boolean;
    });
    labels: {
        pull: string;
        release: string;
        refreshing: string;
        done: string;
    };
    scroller: Element;
    content: Element;
    canvas: Element;
    labelEl: Element;
    reduce: MediaQueryList;
    P: number;
    Pv: number;
    s: number;
    sv: number;
    target: number;
    mode: string;
    busy: boolean;
    grab: {
        kind: any;
        id: any;
        x0: any;
        y0: any;
        D0: number;
        fx: number;
        fy: number;
    };
    tex: any;
    job: any;
    raf: number;
    frame(now: any): void;
    dragged: boolean;
    hover: boolean;
    set({ onRefresh, threshold, labels, haptics }?: {}): void;
    onRefresh: any;
    threshold: any;
    haptics: any;
    /** Refresh as if pulled: it opens over the spinner, refreshes, and closes. */
    refresh(): void;
    destroy(): void;
    dead: boolean;
    maybe: {
        id: any;
        x: any;
        y: any;
        touch?: undefined;
    } | {
        id: any;
        x: any;
        y: any;
        touch: boolean;
    };
    done: boolean;
    doneT: NodeJS.Timeout;
    last: any;
    acc: number;
    clothOn: boolean;
    lastGrab: {
        kind: any;
        id: any;
        x0: any;
        y0: any;
        D0: number;
        fx: number;
        fy: number;
    };
    gl: any;
    prog: any;
    loc: {
        aP: any;
        aN: any;
        aUV: any;
        uCanvas: any;
        uPad: any;
        uUV: any;
        uCell: any;
        uTex: any;
        uFold: any;
    };
    idxBuf: any;
    uvBuf: any;
    pBuf: any;
    nBuf: any;
    count: number;
    pos: Float32Array<ArrayBuffer>;
    bP: Float32Array<ArrayBuffer>;
    bN: Float32Array<ArrayBuffer>;
    warmT: NodeJS.Timeout;
    jobKey: any;
    #private;
}

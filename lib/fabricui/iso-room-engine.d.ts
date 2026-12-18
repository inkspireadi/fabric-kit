// Types for iso-room-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
/**
 * The furniture: each piece's footprint (w along its own x, d along its own y,
 * its back on the -y side) and the simple solids it's made of, in metres from
 * its centre.
 */
export const CATALOG: {
    sofa: {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            x0: any;
            y0: any;
            x1: any;
            y1: any;
            z0: any;
            z1: any;
        }[];
    };
    armchair: {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            x0: any;
            y0: any;
            x1: any;
            y1: any;
            z0: any;
            z1: any;
        }[];
    };
    "coffee-table": {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            x0: any;
            y0: any;
            x1: any;
            y1: any;
            z0: any;
            z1: any;
        }[];
    };
    "side-table": {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            cx: any;
            cy: any;
            r0: any;
            r1: any;
            z0: any;
            z1: any;
            x0: number;
            x1: any;
            y0: number;
            y1: any;
        }[];
    };
    lamp: {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            cx: any;
            cy: any;
            r0: any;
            r1: any;
            z0: any;
            z1: any;
            x0: number;
            x1: any;
            y0: number;
            y1: any;
        }[];
    };
    plant: {
        label: string;
        w: number;
        d: number;
        parts: ({
            t: string;
            cx: any;
            cy: any;
            r0: any;
            r1: any;
            z0: any;
            z1: any;
            x0: number;
            x1: any;
            y0: number;
            y1: any;
        } | {
            t: string;
            cx: any;
            cy: any;
            cz: any;
            r: any;
            x0: number;
            x1: any;
            y0: number;
            y1: any;
            z0: number;
            z1: any;
        })[];
    };
    sideboard: {
        label: string;
        w: number;
        d: number;
        parts: {
            t: string;
            x0: any;
            y0: any;
            x1: any;
            y1: any;
            z0: any;
            z1: any;
        }[];
    };
    rug: {
        label: string;
        w: number;
        d: number;
        flat: boolean;
        parts: {
            t: string;
            x0: any;
            y0: any;
            x1: any;
            y1: any;
            z0: any;
            z1: any;
        }[];
    };
};
/** A living room, 5 × 4 m. */
export const DEFAULT_ITEMS: ({
    kind: string;
    x: number;
    y: number;
    rotation?: undefined;
} | {
    kind: string;
    x: number;
    y: number;
    rotation: number;
})[];
export class IsoRoom {
    /**
     * @param {HTMLElement} root  the .iso element; the drawing goes inside it
     * @param {{ width?: number, depth?: number, wallHeight?: number, items?: Array<{ id?: string, kind: string, x: number, y: number, rotation?: number, label?: string }>, snap?: number, onChange?: (items: Array<{ id: string, kind: string, x: number, y: number, rotation: number }>) => void }} [options]
     *   width, depth: the room inside the walls, m (default 5 × 4) · wallHeight: how tall the two back walls are, m (default 1.5) ·
     *   items: the furniture (kinds: sofa, armchair, coffee-table, side-table, lamp, plant, sideboard, rug) ·
     *   snap: the grid a piece settles onto when let go, m (default 0.1; 0 for none) · onChange: after each move or turn
     */
    constructor(root: HTMLElement, options?: {
        width?: number;
        depth?: number;
        wallHeight?: number;
        items?: Array<{
            id?: string;
            kind: string;
            x: number;
            y: number;
            rotation?: number;
            label?: string;
        }>;
        snap?: number;
        onChange?: (items: Array<{
            id: string;
            kind: string;
            x: number;
            y: number;
            rotation: number;
        }>) => void;
    });
    root: HTMLElement;
    reduce: MediaQueryList;
    opts: {
        width: number;
        depth: number;
        wallHeight: number;
        items: ({
            kind: string;
            x: number;
            y: number;
            rotation?: undefined;
        } | {
            kind: string;
            x: number;
            y: number;
            rotation: number;
        })[] | {
            id?: string;
            kind: string;
            x: number;
            y: number;
            rotation?: number;
            label?: string;
        }[];
        snap: number;
        onChange: (items: Array<{
            id: string;
            kind: string;
            x: number;
            y: number;
            rotation: number;
        }>) => void;
    };
    svg: any;
    pid: string;
    gBack: any;
    gGrid: any;
    gFlat: any;
    gItems: any;
    gTags: any;
    items: any[];
    raf: number;
    last: number;
    drag: {
        it: any;
        id: any;
        px: number;
        py: number;
        sx: any;
        sy: any;
        moved: boolean;
    };
    hover: any;
    selected: any;
    grid: Spring;
    /** Change the room or the furniture. */
    set(options: any): void;
    /** Where everything is now (positions in m from the back corner, turns in degrees). */
    layout(): {
        id: any;
        kind: any;
        x: number;
        y: number;
        rotation: number;
    }[];
    destroy(): void;
    W: number;
    D: number;
    tap: {
        it: any;
        t: number;
    };
    #private;
}
/** A spring for one number: it eases toward `to`, and can be caught at any point. */
declare class Spring {
    constructor(x: any);
    x: any;
    v: number;
    step(to: any, w: any, z: any, dt: any): boolean;
    set(x: any): void;
}
export {};

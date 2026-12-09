// Types for sortable-engine.js, made from its JSDoc by Fabric Kit's registry build.
/* eslint-disable */
export class ClothSort {
    static SP: number;
    static HZ: number;
    static ITERS: number;
    static G: number;
    static F: number;
    static LIFT: number;
    static NEAR: number;
    static FAR: number;
    static REACH: number;
    static BEND: number;
    static PAD: number;
    static "__#private@#cr"(a: any, b: any, c: any, d: any): number;
    /**
     * @param {HTMLElement} list the .so-list (its parent holds the cloth canvas)
     * @param {{ onChange?: (rows: HTMLElement[]) => void }} [options]
     */
    constructor(list: HTMLElement, { onChange }?: {
        onChange?: (rows: HTMLElement[]) => void;
    });
    list: HTMLElement;
    onChange: (rows: HTMLElement[]) => void;
    rows: Element[];
    tex: Map<any, any>;
    drag: {
        row: any;
        from: number;
        to: number;
        S: {
            nx: number;
            ny: number;
            n: number;
            sx: number;
            sy: number;
            W: number;
            H: number;
            p: Float32Array<ArrayBuffer>;
            q: Float32Array<ArrayBuffer>;
            pp: Float32Array<ArrayBuffer>;
            o: Float32Array<ArrayBuffer>;
            k: Float32Array<ArrayBuffer>;
            rp: Float32Array<ArrayBuffer>;
        };
        phase: string;
        id: number;
        x: number;
        y: number;
        z: number;
        zv: number;
        fx: number;
        fy: number;
        px: number;
        py: number;
        dy: number;
        gx0: number;
        shape: number;
        vx: number;
        vy: number;
    };
    running: boolean;
    reduce: boolean;
    canvas: HTMLCanvasElement;
    gl: WebGL2RenderingContext;
    ready: Promise<void>;
    lx: number;
    ly: number;
    cw: number;
    chh: number;
    dpr: number;
    rh: number;
    rw: number;
    step: number;
    last: any;
    acc: any;
    prog: WebGLProgram;
    uCanvas: WebGLUniformLocation;
    uCell: WebGLUniformLocation;
    uFold: WebGLUniformLocation;
    vbo: WebGLBuffer;
    ibo: WebGLBuffer;
    stride: number;
    texture: WebGLTexture;
    vlen: any;
    iS: any;
    /** stop (the component is leaving the page): no frame or GL context left running */
    destroy(): void;
    #private;
}

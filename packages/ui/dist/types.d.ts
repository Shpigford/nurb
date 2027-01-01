export type Severity = "fail" | "warn";
/** A part as a person sees it: ready to print, needs a fix, or not built. Warnings are the agent's, so they never show here. */
export type Verdict = "pass" | "fail" | "none";
export interface Finding {
    rule: string;
    label?: string;
    severity: Severity;
    message: string;
    /** Flat triangle soup of the guilty face in part coordinates, when the rule names one. */
    face?: number[] | null;
    /** A point on the guilty geometry, for the pin. */
    where?: [number, number, number] | null;
}
/** An edge polish() could not chamfer, in part coordinates: its midpoint and its path as flat xyz. */
export interface SharpEdge {
    at: [number, number, number];
    length: number;
    line: number[];
}
export type ParamKind = "float" | "int" | "bool" | "str" | "choice" | "color" | "artwork" | "layout";
export interface Param {
    name: string;
    kind: ParamKind;
    default: number | boolean | string;
    min?: number;
    max?: number;
    step?: number;
    description?: string;
    /** A choice's options, in the order the part declared them. */
    options?: string[];
    /** What to say this size in, and how many mm one of its numbers is. Only where the engine is certain, in a design with nothing to print. */
    unit?: "in" | "mm";
    mm?: number;
    /** It only drives a motion, and never changes a shape: Move and the handle on the part are for that. */
    pose?: boolean;
    /** It comes from a setting several parts share. `plain` is that setting itself, and typing it changes all of `parts`. */
    shared?: {
        file: string;
        name: string;
        plain: boolean;
        parts: string[];
    };
}
/** One setting a person changed and the part kept, with what it was. `variant` is the saved set of sizes it is in. */
export interface SavedChange {
    name: string;
    from: number | boolean | string;
    to: number | boolean | string;
    variant: string | null;
    /** It put an earlier one back. */
    undo?: boolean;
    /** It is a setting these parts share, and all of them changed. */
    shared?: {
        file: string;
        name: string;
        parts: string[];
    };
    /** The other number of a pair, for `grid_x` or `grid_y`. */
    beside?: number;
}
/** Current slider values keyed by parameter name. */
export type Params = Record<string, number | boolean | string>;
/** A named set of slider values saved on a part. */
export interface Variant {
    name: string;
    /** Every parameter the part still has, as saved. */
    values: Params;
    /** Parameters saved in it that the part no longer has. */
    dropped: string[];
    /** Its own picture. Older engines send none. */
    thumbnail_url?: string;
}
export interface SpecDimension {
    callout?: string;
    drawing?: {
        page: number;
        view: string;
        label: string;
        leader: string;
        hidden: boolean;
        preview?: string;
    } | null;
    name: string;
    value_mm: number;
    how: string;
    source?: "standard" | "measured" | "asked" | "doctrine";
    provisional: boolean;
}
export interface Spec {
    part_name: string;
    summary: string;
    params: {
        name: string;
        kind: string;
        default: number | boolean | string;
        description: string;
    }[];
    dimensions: SpecDimension[];
    acceptance: {
        criterion: string;
        check: string;
    }[];
    conventions: {
        expose_params: boolean;
        parameter_style: string;
        notes?: string[];
    };
}
export type StepStatus = "running" | "done" | "failed";
/** One tool call as the transcript shows it: a verb, an object, and how long it took. */
export interface ToolStep {
    id: string;
    /** Closed vocabulary, upper-cased by the card: build, check, measure, export, ... */
    verb: string;
    object: string;
    status: StepStatus;
    /** ISO timestamp; a running step counts up from it. */
    started_at: string;
    /** Set once the step lands; a running step has none. */
    elapsed_s?: number;
    input?: unknown;
    output?: string;
}
export type BuildStatus = "running" | "passed" | "failed" | "error";
/** A part requirement or a saved inventory entry. Only a subset has CAD geometry. */
export interface HardwareItem {
    kind: "screw" | "insert" | "nut" | "magnet" | "weight" | "nfc_tag" | "bumper" | "zip_tie" | "oring" | "board" | "wall_screw" | "strip" | "bearing" | "pin" | "lamp_socket" | "bulb" | "lamp_puck" | "washer" | "spacer" | "standoff" | "spring" | "clip" | "rivet" | "hinge" | "latch" | "bushing" | "threaded_rod" | "lead_screw" | "coupler" | "belt" | "pulley" | "gear" | "rail" | "extrusion" | "slot_nut" | "motor" | "servo" | "fan" | "switch" | "connector" | "electronics" | "led" | "nozzle" | "tube" | "fitting" | "rivet_nut" | "barrel" | "ball_joint" | "plunger" | "shaft_collar" | "bracket" | "wheel" | "roller" | "grommet" | "seal" | "hose_clamp" | "pump" | "valve" | "adhesive" | "sensor" | "display" | "battery" | "relay" | "solenoid" | "cable" | "cable_gland" | "camera" | "other";
    /** The thread, like "M4", a magnet's, weight's, NFC tag's or bumper's size as sold, like "6x3", "10x5x2" or "12.7x3.6", a zip tie's width, like "3.6", an O-ring's, like "AS568-030" or "20x2", a board's key, like "pi4", a wall screw's gauge, like "#8", a strip's, like "medium", a bearing's number, like "608", a pin's diameter in mm, like "3", a lamp socket's cap, like "E26", a bulb's name, like "A19", or a puck's key, like "bambu-lamp-kit". */
    size: string;
    /** mm: under the head for a socket head, overall for a flat head, and an insert's or a pin's own. */
    length?: number;
    /** An insert's outside diameter, mm. */
    od?: number;
    /** An insert's hole, mm, when the person gave one. */
    hole?: number;
    head?: "socket" | "button" | "flat" | "pan" | "round" | "hex" | "truss" | "low" | "flange" | "set" | "shoulder" | "thumb" | "tapping" | "wood";
    /** A nut or washer style. Plain nuts are hex nuts. */
    style?: string;
    /** Built from the numbers by the engine, so it reads the same everywhere. */
    name: string;
    /** What to do while printing, like where to pause for an embedded magnet. One part's build only. */
    note?: string;
    /** How many; a saved piece of hardware has none. */
    count: number;
}
export interface HoleControl {
    editable?: boolean;
    param: string;
    center: [number, number, number];
    axis: 0 | 1 | 2;
    diameter: number;
    depth: number;
}
export interface FaceControl {
    param: string;
    axis: 0 | 1 | 2;
    center: [number, number, number];
    sign: number;
    /** Signed plane travel per millimeter of the parameter. */
    travel: number;
    position: boolean;
}
export interface BuildStats {
    face_controls?: FaceControl[];
    hole_controls?: HoleControl[];
    size_mm?: [number, number, number];
    finished_bbox?: [number, number, number];
    /** Each layout the build drew, with every compartment's inside size in mm, across then deep. */
    compartments?: {
        layout: string;
        cells: Record<string, [number, number]>;
    }[];
    volume_mm3?: number;
    faces?: number;
    triangles?: number;
    build_s?: number;
    render_error?: string;
    /** How many pieces a part cut to fit the bed prints as. */
    pieces?: number;
    /** How those pieces line up across each cut. */
    joint?: "pins" | "dovetail" | "puzzle" | "glue";
    /** The attached files a mesh part was cut from, as the project keeps them. */
    meshes?: MadeFrom[];
}
/** An attached file: its path, and for one with small faults also what nurb fixed in its own copy. With `solid` it became a solid, which has edges and faces again. */
export type MadeFrom = string | {
    path: string;
    mended: string;
    solid?: true;
};
export interface BuildEvent {
    id: string;
    part_name: string;
    status: BuildStatus;
    started_at: string;
    elapsed_s?: number;
    revision?: number;
    steps: ToolStep[];
    findings: Finding[];
    stats?: BuildStats;
    /** The trimmed traceback when status is "error". */
    error?: string;
    render_url?: string;
    glb_url?: string;
}
export interface Measurement {
    name: string;
    value_mm: number;
    unit?: string;
    how: string;
    provisional: boolean;
    previous_value_mm?: number | null;
    /** Parts that read this measurement and were built before it changed. */
    stale_parts?: string[];
}
/** A size the agent asked the person for, and what became of it. */
export interface SizeAsk {
    name: string;
    measure: string;
    why: string;
    unit: "mm" | "in";
    guess_mm: number;
    diagram?: string;
    state: "open" | "measured" | "guessed" | "dropped";
    value_mm: number | null;
    /** The answer went to the agent, with the others. */
    told: boolean;
}
/** A real product the agent looked up. */
export interface FoundProduct {
    name: string;
    /** How to tell it from the others. */
    about: string;
    link: string;
    from: "maker" | "shop" | "other";
    /** Where the engine has it, or null when there is none. */
    photo: string | null;
    sizes: {
        name: string;
        label: string;
        /** Several when pages disagree, none when nobody says. */
        mm: number[];
        /** Where it is from, or what is known since the yes. */
        note: string;
        link: string | null;
        /** Somebody has to measure it. */
        open: boolean;
    }[];
}
/** The card that asks "Is this the one?", with the best match first. */
export interface FoundAsk {
    state: "open" | "yes" | "different" | "dropped";
    picked: number;
    products: FoundProduct[];
}
export type FoundAnswer = {
    product: number;
} | {
    different: string;
};
/** What the agent asked once: which tools the person has besides a printer. */
export interface ToolsAsk {
    state: "open" | "answered" | "skipped" | "dropped";
    /** The common tools to tick, in the engine's order. */
    offered: string[];
    /** The printers already set up, by name. */
    printers: string[];
    /** What they said they can use, once it is answered. */
    tools?: string[];
}
/** The tools ticked and typed, or that the person would rather not say. */
/** `printer` is the model picked for a 3D printer that is not saved yet. */
export type ToolsAnswer = {
    printer?: string;
    tools: (string | {
        name: string;
        takes?: string;
    })[];
    other?: string;
    skip?: true; /** The unit the card showed sizes in. */
    shown_in?: "in" | "mm";
};
/** What the person typed, or that they do not know, or that they will not say. */
export type SizeAnswer = {
    size: string;
    unit: "mm" | "in";
    how?: "calipers" | "ruler" | "lookup";
    guess?: never;
} | {
    guess: true;
    size?: never;
    unit?: never;
    how?: never;
} | {
    skip: true;
    size?: never;
    unit?: never;
    how?: never;
};
export interface MessageAttachment {
    id: string;
    url: string;
    width: number;
    height: number;
}
/** One of two designs built for a choice: its name, what it trades, and a picture (base64 PNG). */
export interface DesignOption {
    method: string;
    tradeoff: string;
    picture: string;
}
export type MessagePayload = {
    type: "build";
    build: BuildEvent;
    tool?: string;
    change?: SavedChange;
}
/** The same, before the build of it is in. */
 | {
    type: "change";
    tool?: string;
    change: SavedChange;
}
/** All sizes of a part, to change one by typing. Only which part: the numbers are the part's own. */
 | {
    type: "sizes";
    part_id: string;
    tool?: string;
}
/** Another size of a part that nurb saved, as it was then. */
 | {
    type: "saved_size";
    part_id: string;
    name: string;
    values: Params;
    size_mm?: number[] | null;
    tool?: string;
} | {
    type: "spec";
    spec: Spec;
    model?: string;
    effort?: string;
    tool?: string;
} | {
    type: "measurement";
    measurement: Measurement;
    tool?: string;
}
/** A program for a board changed. `was` is what it was, in people's words, and `undo` whether it can be taken back. */
 | {
    type: "code_change";
    project_id: string;
    program_id: string;
    revision: string;
    was: string;
    undo: boolean;
    tool?: string;
}
/** A measurement or a shared file changed, and every part that uses it is built again. Without a name it was a shared file. */
 | {
    type: "followed";
    id: string;
    project_id: string;
    name?: string;
    from?: number;
    to?: number;
    unit?: string;
    count: number;
    done: number; /** Of building left. */
    seconds: number;
    problems: string[];
    undone: boolean;
    undo: boolean; /** Several numbers that changed as one. */
    changes?: {
        name: string;
        from: number;
        to: number;
        unit: string;
    }[]; /** There may be prints to make again. */
    prints?: boolean;
    tool?: string;
} | {
    type: "system_made";
    id: string;
    project_id: string;
    count: number; /** Parts that came with it, like a bracket or a test print. */
    new?: string[]; /** How many got a new shape, after a yes. */
    changed: number; /** The ones that stayed as they are. */
    left: {
        id: string;
        name: string;
        says: string;
    }[];
    undone: boolean;
    undo: boolean; /** Nothing but what goes in them was drawn, for the pictures. */
    shown?: boolean;
    tool?: string;
} | {
    type: "ask";
    ask: SizeAsk;
    tool?: string;
} | ({
    type: "tools";
    tool?: string;
} & ToolsAsk) | ({
    type: "found";
    tool?: string;
} & FoundAsk) | {
    type: "designs";
    designs: DesignOption[];
    part_name?: string | null;
    tool?: string;
} | {
    type: "step";
    step: ToolStep;
    tool?: string;
} | {
    type: "part_written";
    part_id: string;
    tool?: never;
};
export interface Message {
    id: string;
    role: "user" | "assistant" | "event";
    content: string | null;
    payload?: MessagePayload;
    attachments?: MessageAttachment[];
    /** The names of the files sent with this turn. */
    files?: string[];
    /** A small picture for each of `files`, in order, or null for a file that is not a photo. */
    thumbnails?: (string | null)[];
    photo_readings?: {
        index: number;
        sha256: string;
        opening: "left" | "right" | "up" | "down" | "unclear";
        reader: string;
    }[];
    sequence_number?: number;
    /** The number the chat shows beside it, counted by the engine so a person and an agent quote the same one. Null on a line with nothing said. */
    number?: number | null;
    created_at: string;
    /** The part this line belongs to. Null is a folder's project-wide conversation. */
    part?: string | null;
    /** Who answered, or who was asked. Absent on rows from before this was kept. */
    agent?: string | null;
    /** The model that agent was set to, by the name its menu gives it. Absent on rows from before this was kept. */
    model?: string;
    /** A line nurb itself wrote, about something no agent did. */
    by_app?: boolean;
    /** The library chat's row this one is a copy of: it was said there, about this part. */
    from_library?: string;
}

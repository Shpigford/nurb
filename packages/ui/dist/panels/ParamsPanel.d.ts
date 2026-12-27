import { ReactNode } from 'react';
import { BuildStats, Param, Params, FontChoice, Variant } from '../types';
import { Numbered } from './paramsState';
export interface ParamsPanelProps {
    holes?: BuildStats["hole_controls"];
    revealSize?: {
        param: string;
    };
    onSizeHighlight?: (source: "focus" | "hover", name?: string) => void;
    params: Param[];
    /** The card is folded away. Only changes that are not saved, and what saving them said, still show. */
    folded?: boolean;
    /** The saved variant the values are standing on, which is nothing unsaved. */
    variant?: string | null;
    /** Whether the sizes are open under the choices. Without `onOpen` there is no row to close them with. */
    open?: boolean;
    onOpen?: (open: boolean) => void;
    /** Leads the card: a part's saved variants. */
    top?: ReactNode;
    /** Rows about the part itself, under its sizes. */
    details?: ReactNode;
    /** Session values keyed by parameter name; anything missing reads its default. */
    values: Params;
    onChange: (values: Params) => void;
    /** A slider or a number is held, and then let go wherever the pointer ends up. */
    onHold?: (held: boolean) => void;
    /** The edited values only, keyed by name. An untouched panel never gets here. */
    onApply: (values: Params) => void;
    /** The last build's numbers, for a layout's compartments. */
    stats?: BuildStats | null;
    /** A build that failed at these values; the panel keeps showing the controls. */
    error?: string | null;
    /** What Apply said, once it landed. */
    note?: string | null;
    /** The project's logos and drawings, for an artwork parameter's tiles, and the way to add one. */
    artwork?: ArtworkSource;
    /** The part's saved variants, so naming one can say when it replaces another. Picking them is VariantPicker's. */
    variants?: Variant[];
    onSaveVariant?: (name: string) => Promise<void>;
    /** The fonts a part can name, from GET /api/fonts. A font choice draws each one in its face. */
    fonts?: FontChoice[];
}
export interface ArtworkSource {
    /** Each kept drawing by name, with the URL of its outlines as a part gets them. */
    kept: {
        name: string;
        picture: string;
    }[];
    /** Keeps a file with the project and answers the name it was kept under. */
    onAdd: (file: File) => Promise<string>;
}
/** "holster.stl and truck_insert.stl", the names the person attached them under. */
export declare function meshNames(paths: string[]): string;
interface SizeProps {
    id: string;
    param: Param;
    value: number;
    dirty: boolean;
    unit?: string;
    /** The last try with this number was refused. */
    invalid?: boolean;
    holeCount?: number;
    onSizeHighlight?: ParamsPanelProps["onSizeHighlight"];
    onValue: (value: number) => void;
}
export declare function SizeRow(props: SizeProps): import("react").JSX.Element;
export declare function Stepper({ id, param, value, narrow, wide, onValue }: {
    id: string;
    param: Param;
    value: number;
    narrow?: boolean;
    wide?: boolean;
    onValue: (value: number) => void;
}): import("react").JSX.Element;
export declare function TextBox({ id, value, label, className, onValue }: {
    id: string;
    value: string;
    label?: string;
    className: string;
    onValue: (value: string) => void;
}): import("react").JSX.Element;
export declare function NumberedRow({ run, prefix, values, dirty, holes, onSizeHighlight, onValue, onReset }: {
    run: Numbered;
    prefix: string;
    values: Params;
    dirty: Params;
    holes: ParamsPanelProps["holes"];
    onSizeHighlight: ParamsPanelProps["onSizeHighlight"];
    onValue: (name: string, value: number | boolean | string) => void;
    onReset: (params: Param[]) => void;
}): import("react").JSX.Element;
export declare const FILAMENTS: {
    name: string;
    hex: string;
}[];
export default function ParamsPanel({ holes, revealSize, onSizeHighlight, params, folded, variant, open, onOpen, top, details, values, onChange, onHold, onApply, stats, error, note, artwork, variants, onSaveVariant, fonts, }: ParamsPanelProps): import("react").JSX.Element | null;
/** How big the part is, and in how many pieces it prints. */
export declare function PartSize({ stats, unit, building, now, room, line, onChooseJoint }: {
    stats?: BuildStats | null;
    /** The size line with numbers to type in, in place of the plain one. */
    line?: ReactNode;
    /** What the size is said in: mm unless it says inches. */
    unit?: "in";
    /** A rebuild is on its way, so these are the numbers of the shape still on the stage. */
    building?: boolean;
    /** Its size with the pieces where a motion has put them. */
    now?: [number, number, number];
    /** What it needs around it to move. */
    room?: {
        text: string;
        title: string;
    };
    /** Writes a request in the chat to offer the joint between a split part's pieces as a choice. */
    onChooseJoint?: () => void;
}): import("react").JSX.Element | null;
export {};

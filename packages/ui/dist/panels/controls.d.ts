import { Param, Params } from '../types';
import { Numbered } from './paramsState';
export interface ArtworkSource {
    /** Each kept drawing by name, with the URL of its outlines as a part gets them. */
    kept: {
        name: string;
        picture: string;
    }[];
    /** Keeps a file with the project and answers the name it was kept under. */
    onAdd: (file: File) => Promise<string>;
}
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
export declare function NumberedRow({ run, prefix, values, onValue }: {
    run: Numbered;
    prefix: string;
    values: Params;
    onValue: (name: string, value: number | boolean | string) => void;
}): import("react").JSX.Element;
export declare const FILAMENTS: {
    name: string;
    hex: string;
}[];

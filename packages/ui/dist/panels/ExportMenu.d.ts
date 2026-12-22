import { Ref } from 'react';
export type ExportFormat = "3mf" | "stl" | "step" | "gif";
/** What the slicer said about a print, once it has answered. */
export interface ExportStatus {
    state: "queued" | "succeeded" | "failed";
    grams?: number | null;
    seconds?: number | null;
    /** Which slicer said so. */
    slicer?: string;
    error?: string | null;
}
export interface ExportMenuProps {
    /** Opens the file types, for a host that offers the download somewhere else too. */
    ref?: Ref<{
        open: () => void;
    }>;
    /** Stable identity of the part being exported. */
    partId: string;
    /** Builds the file and hands it over. The menu shows a pending state until this settles. */
    export: (format: ExportFormat) => Promise<void>;
    /** The file would be of a shape that is about to change. */
    disabled?: boolean;
    revision?: number;
    /** The build the prepared file came from; a newer one makes that file stale. */
    runId?: string | null;
    /** The slicer on this computer, when the host can hand it a file. It is then what the button does. */
    openIn?: {
        name: string;
        open: () => Promise<void>;
    } | null;
}
export default function ExportMenu({ ref, partId, export: runExport, disabled, revision, runId, openIn }: ExportMenuProps): import("react").JSX.Element;

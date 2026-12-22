import { Ref } from 'react';
export type ExportFormat = "3mf" | "stl" | "step" | "gif";
/** What the slicer said about the last export, once it has answered. */
export interface ExportStatus {
    state: "queued" | "succeeded" | "failed";
    grams?: number | null;
    seconds?: number | null;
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
    /** The slicer estimate for the export just handed out. */
    status?: ExportStatus | null;
    revision?: number;
    /** The build the prepared file came from; a newer one makes that file stale. */
    runId?: string | null;
    onComparePrint?: () => void;
    /** Opens the print plate for several copies of this part. */
    onCopies?: () => void;
    /** The slicer on this computer, when the host can hand it a file. */
    openIn?: {
        name: string;
        open: () => Promise<void>;
    } | null;
}
export default function ExportMenu({ ref, partId, export: runExport, status, revision, runId, openIn, onComparePrint, onCopies }: ExportMenuProps): import("react").JSX.Element;

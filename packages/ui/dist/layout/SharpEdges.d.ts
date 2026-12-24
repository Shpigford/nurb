export interface SharpEdgesProps {
    /** Edges the part asked polish() to chamfer. */
    asked: number;
    /** Edges the chamfer landed on. */
    kept: number;
    /** Sharp edges the viewer can draw: the rest moved with the part after polish. */
    placed: number;
    shown: boolean;
    /** Nothing in the project is printed. */
    unprinted?: boolean;
    onToggle: () => void;
}
export default function SharpEdges({ asked, kept, placed, shown, unprinted, onToggle }: SharpEdgesProps): import("react").JSX.Element | null;

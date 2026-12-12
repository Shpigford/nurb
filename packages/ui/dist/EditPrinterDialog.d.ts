import { CustomPrinterInput, SlicerChoice } from './AddPrinterDialog';
export interface EditablePrinter {
    name: string;
    label: string;
    bed: number[];
    custom?: boolean;
    customized?: boolean;
    default_bed?: number[];
    slicer?: string | null;
    slicer_app?: string | null;
}
export interface EditPrinterDialogProps {
    printer: EditablePrinter;
    slicers?: SlicerChoice[];
    busy?: boolean;
    error?: string | null;
    onSave: (input: CustomPrinterInput) => void;
    onReset?: () => void;
    onClose: () => void;
}
export default function EditPrinterDialog({ printer, slicers, busy, error, onSave, onReset, onClose, }: EditPrinterDialogProps): import("react").JSX.Element;

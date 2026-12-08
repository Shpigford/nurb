import { HardwareItem } from '../types';
/** True when the person saved this piece of hardware in Settings. A board is never saved there, so it is never marked. */
export declare function onHand(item: HardwareItem, saved: HardwareItem[]): boolean;
export interface HardwareListProps {
    items: HardwareItem[];
    /** The person's saved hardware. Null or empty marks nothing: they have not said what they own. */
    saved?: HardwareItem[] | null;
    /** Opens where the saved hardware is kept. The served page has none. */
    onManage?: () => void;
}
export default function HardwareList({ items, saved, onManage }: HardwareListProps): import("react").JSX.Element;
/** Rows from several builds added together, for a project's whole list. */
export declare function totalHardware(lists: (HardwareItem[] | undefined)[]): HardwareItem[];

import { HardwareItem } from '../types';
export declare function onHand(item: HardwareItem, saved: HardwareItem[]): boolean;
export interface HardwareListProps {
    items: HardwareItem[];
    /** The person's saved hardware. Null or empty marks nothing: they have not said what they own. */
    saved?: HardwareItem[] | null;
    /** Opens where the saved hardware is kept. The served page has none. */
    onManage?: () => void;
    /** Part of a longer list: no rules between the rows, and no dot to match a piece on the stage. */
    plain?: boolean;
}
export default function HardwareList({ items, saved, onManage, plain }: HardwareListProps): import("react").JSX.Element;
/** Rows from several builds added together, for a project's whole list. */
export declare function totalHardware(lists: (HardwareItem[] | undefined)[]): HardwareItem[];

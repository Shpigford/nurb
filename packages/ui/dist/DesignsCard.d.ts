import { DesignOption } from './types';
export default function DesignsCard({ designs, onChoose }: {
    designs: DesignOption[];
    onChoose?: (design: DesignOption) => void;
}): import("react").JSX.Element;

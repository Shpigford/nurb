import { Spec, SpecDimension } from './types';
export declare function sourceOf(dim: SpecDimension): "standard" | "measured" | "asked" | "doctrine";
export default function SpecCard({ spec }: {
    spec: Spec;
    model?: string;
    effort?: string;
}): import("react").JSX.Element;

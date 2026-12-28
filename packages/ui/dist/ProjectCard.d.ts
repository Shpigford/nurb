import { MenuItem } from './Menu';
export interface ProjectCardProject {
    id: string;
    name: string;
    parts: number;
    /** When its newest part last built. */
    builtAt?: string | null;
    /** Its parts, newest first; the card pictures up to four. A part with no picture
     * yet is drawn from its size, the way its own card draws it. */
    pictures: {
        thumbnailUrl?: string | null;
        bbox?: number[] | null;
    }[];
    /** A turn is running in the project's conversation. */
    designing?: boolean;
    /** Whether others can see it, or some of it, on nurb.app. */
    mark?: {
        says: string;
        seen: boolean;
    };
}
export default function ProjectCard({ project, onOpen, menu, }: {
    project: ProjectCardProject;
    onOpen: () => void;
    menu?: MenuItem[];
}): import("react").JSX.Element;

import { MenuItem } from './Menu';
export interface ProjectCardProject {
    id: string;
    name: string;
    parts: number;
    /** When its newest part last built. */
    builtAt?: string | null;
    /** What it makes, up to four things. One with no picture yet is drawn from its
     * size, the way its own card draws it. */
    pictures: {
        thumbnailUrl?: string | null;
        bbox?: number[] | null;
    }[];
    /** A turn is running in the project's conversation. */
    designing?: boolean;
    /** Its parts share a way to fit together: the picture is all of them in place, and the card is as large as four. */
    system?: {
        says: string;
        parts: number;
        printed: number;
        picture: ((dark: boolean) => string) | null;
    };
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

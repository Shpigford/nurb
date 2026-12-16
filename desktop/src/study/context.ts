import { createContext, useContext } from "react";
import type { useStudySession } from "./session";

export const Study = createContext<ReturnType<typeof useStudySession> | null>(null);
export const useStudy = () => useContext(Study)!;

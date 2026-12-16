declare module "*/study/public/models.mjs" {
  export const models: Record<string, string>;
  export const levels: Record<string, string>;
  export const versions: Record<string, string>;
}

declare module "*/study/public/rotate.mjs" {
  export function rotation(frame: HTMLElement, turned: () => void): {
    show(path: string): void;
    clear(): void;
    reset(): void;
    destroy(): void;
  };
}

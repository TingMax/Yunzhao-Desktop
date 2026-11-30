import { Clipboard, FolderInput, KeyRound, Languages, ListChecks, Music2, type LucideIcon } from "lucide-react";
import type { PageDot } from "./types";

export const PAGE_ICONS: Record<PageDot, LucideIcon> = {
  todo: ListChecks,
  music: Music2,
  clipboard: Clipboard,
  shelf: FolderInput,
  vault: KeyRound,
  translation: Languages,
};

import type { LucideIcon } from "lucide-react";

export type Row = { id: number | string; [key: string]: string | number };
export type PageKey =
  | "dashboard"
  | "participants"
  | "packages"
  | "shirts"
  | "topup"
  | "reports"
  | "settings"
  | "help";
export type Column = {
  key: string;
  label: string;
  type?: "text" | "email" | "number" | "select";
  options?: string[];
};
export type PageProps = {
  adminName: string;
  eventName: string;
  eventDate: string;
  eventVenue: string;
  participants: Row[];
  sales: number;
  shirts: Row[];
  tokens: Row[];
  nav: { key: PageKey; label: string; icon: LucideIcon }[];
  setPage: (key: PageKey) => void;
  rowsByPage: Record<string, Row[]>;
  page: string;
  config: Record<string, { title: string; subtitle: string; columns: Column[] }>;
  filtered: Row[];
  exportCsv: (rows: Row[], columns: Column[], file: string) => void;
  setDialog: (row: Row | "new" | null) => void;
  saveByPage: Record<string, (rows: Row[]) => void>;
  deleteRow: (page: string, id: number | string) => Promise<void>;
  participantError: string;
  participantLoading: boolean;
  notify: (message: string) => void;
  updateParticipant: (row: Row) => void;
  paid: number;
  setEventName: (value: string) => void;
  setEventDate: (value: string) => void;
  setEventVenue: (value: string) => void;
  setAdminName: (value: string) => void;
};

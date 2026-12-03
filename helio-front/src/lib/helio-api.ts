import { request as apiRequest, type MeResponse } from "./api";
import { useQuery } from "@tanstack/react-query";

export type BrainKind = "personal" | "agent" | "company";
export interface Brain {
  id: string;
  name: string;
  kind: BrainKind;
  workspace_id: string;
  storage?: { mode: string; configured: boolean; provider?: string; bucket?: string };
}
export interface Plan {
  id: string;
  name: string;
  tagline: string;
  price_monthly: number | null;
  currency: string;
  features: string[];
  limits: { questions_per_month: number | null; seats: number | null; graphs: number | null };
}
export type Session = MeResponse;
export interface BrainDocument {
  id: string;
  title: string;
  status: string;
  created_at: string;
}
export interface Match {
  document_id: string;
  chunk_id: string;
  text: string;
  score: number;
  citation?: string;
}
export interface AgentKey {
  id: string;
  name: string;
  prefix: string;
  workspace_id?: string;
  revoked_at?: string | null;
}

export async function request<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
  signal?: AbortSignal,
): Promise<T> {
  return apiRequest<T>(path, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    ...(signal ? { signal } : {}),
  });
}
export function useSession() {
  return useQuery({
    queryKey: ["helio-session"],
    queryFn: () => request<Session>("/api/auth/me"),
    retry: false,
    staleTime: 30_000,
  });
}
export const brainDescriptions: Record<
  BrainKind,
  { title: string; summary: string; detail: string }
> = {
  personal: {
    title: "Personal",
    summary: "Your own space to think.",
    detail:
      "Keep notes, research and projects in a brain private to your user. Run the desktop backend on your device for local storage.",
  },
  agent: {
    title: "Agent",
    summary: "Memory your agents can use.",
    detail:
      "Give an agent a scoped API key to retrieve relevant context from its brain, without opening every workspace in your account.",
  },
  company: {
    title: "Company",
    summary: "A shared understanding.",
    detail:
      "Bring team knowledge into an account workspace. Find source evidence behind a decision, a project or a handover.",
  },
};

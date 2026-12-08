import { deployedProjects, projectSourceSystems } from "@/lib/portal-data";
import type { ControlSnapshot, ManagedServiceUser } from "@/lib/platform-types";

/** Quem entrou em cada sistema, a partir dos usuários que cada sistema sincroniza com o Portal. */
export type SystemAccessRow = {
  email: string;
  name: string;
  role: string;
  company: string;
  lastAccessAt: string;
  online: boolean;
  device: string | null;
};
export type SystemAccess = {
  sourceSystem: string;
  systemName: string;
  totalUsers: number;
  rows: SystemAccessRow[];
};

const ONLINE_MS = 5 * 60_000;

export function lastAccessOf(user: ManagedServiceUser) {
  const times = [user.lastLoginAt, user.lastSeenAt, user.lastActivityAt]
    .map((value) => (value ? Date.parse(value) : NaN))
    .filter(Number.isFinite);
  return times.length ? Math.max(...times) : null;
}

export function systemNameOf(sourceSystem: string) {
  const projectId = Object.entries(projectSourceSystems).find(([, source]) => source === sourceSystem)?.[0];
  return deployedProjects.find((project) => project.id === projectId)?.name ?? sourceSystem;
}

export function buildSystemAccess(snapshot: ControlSnapshot, sinceMs: number, now = Date.now()): SystemAccess[] {
  const companies = new Map(snapshot.companies.map((company) => [company.id, company.tradeName || company.legalName]));
  const bySystem = new Map<string, ManagedServiceUser[]>();
  for (const user of snapshot.serviceUsers) {
    if (!user.sourceSystem) continue;
    bySystem.set(user.sourceSystem, [...(bySystem.get(user.sourceSystem) ?? []), user]);
  }
  return [...bySystem.entries()]
    .map(([sourceSystem, users]) => ({
      sourceSystem,
      systemName: systemNameOf(sourceSystem),
      totalUsers: users.length,
      rows: users
        .map((user) => ({ user, last: lastAccessOf(user) }))
        .filter((item): item is { user: ManagedServiceUser; last: number } => item.last !== null && item.last >= sinceMs)
        .sort((a, b) => b.last - a.last)
        .map(({ user, last }) => ({
          email: user.email,
          name: user.name,
          role: user.role,
          company: companies.get(user.tenantId) ?? "Cliente não vinculado",
          lastAccessAt: new Date(last).toISOString(),
          online: now - last <= ONLINE_MS,
          device: [user.deviceType, user.operatingSystem, user.browser].filter(Boolean).join(" · ") || null,
        })),
    }))
    .sort((a, b) => b.rows.length - a.rows.length || a.systemName.localeCompare(b.systemName, "pt-BR"));
}

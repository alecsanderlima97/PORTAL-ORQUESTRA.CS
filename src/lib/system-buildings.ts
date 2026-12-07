import { classifyPlan, PLAN_LABELS, type PlanTier } from "@/lib/plan-catalog";
import { deployedProjects, projectSourceSystems, type ProjectAccent } from "@/lib/portal-data";
import type { ControlSnapshot, ManagedService } from "@/lib/platform-types";

/** Usuário considerado online se foi visto nos últimos 5 minutos. */
const ONLINE_MS = 5 * 60 * 1000;
/** Papéis de usuário final (não mostram e-mail, só contagem). */
const END_USER_ROLE = /aluno|cliente|paciente|consumidor|usu[aá]rio final|end ?user|member|membro/i;

export type SystemClient = {
  serviceId: string;
  companyName: string;
  monthlyFee: number | null;
  planLabel: string;
  subscriptionStatus: string;
  accessStatus: string;
  blocked: boolean;
};

export type SystemBuilding = {
  id: string;
  name: string;
  accent: ProjectAccent;
  url: string | null;
  availability: string;
  clients: SystemClient[];
  monthlyTotal: number;
  plans: Array<{ label: string; count: number }>;
  users: { total: number; owners: number; administrators: number; staff: number; endUsers: number; online: number };
  presenceTracking: boolean;
  teamOnline: Array<{ email: string; role: string; companyName: string }>;
  blocked: number;
  lastActivityAt: string | null;
};

const normalize = (value: string | null | undefined) =>
  (value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function belongsTo(service: ManagedService, projectId: string, projectName: string) {
  const source = projectSourceSystems[projectId];
  if (source && service.sourceSystem === source) return true;
  if (service.vercelProjectName && service.vercelProjectName === projectId) return true;
  return !service.sourceSystem && normalize(service.name).includes(normalize(projectName));
}

export function buildSystemBuildings(snapshot: ControlSnapshot, now = Date.now()): SystemBuilding[] {
  return deployedProjects
    .filter((project) => project.status !== "tecnico")
    .map((project) => {
      const services = snapshot.services.filter((service) => belongsTo(service, project.id, project.name));
      const serviceIds = new Set(services.map((service) => service.id));
      const companyName = (tenantId: string | null) => {
        const company = snapshot.companies.find((item) => item.id === tenantId);
        return company ? company.tradeName || company.legalName : "Cliente não vinculado";
      };

      const planCounts = new Map<PlanTier, number>();
      const clients = services.map((service): SystemClient => {
        const tier = classifyPlan(service.monthlyFee, service.type);
        planCounts.set(tier, (planCounts.get(tier) ?? 0) + 1);
        return {
          serviceId: service.id,
          companyName: companyName(service.tenantId),
          monthlyFee: service.monthlyFee,
          planLabel: PLAN_LABELS[tier],
          subscriptionStatus: service.subscriptionStatus,
          accessStatus: service.accessStatus,
          blocked: service.accessStatus === "bloqueado" || service.subscriptionStatus === "bloqueado",
        };
      });

      const users = { total: 0, owners: 0, administrators: 0, staff: 0, endUsers: 0, online: 0 };
      let presenceTracking = false;
      let lastActivityAt: string | null = null;
      for (const service of services) {
        const usage = service.usageSummary;
        if (!usage) continue;
        users.total += usage.totalUsers;
        users.owners += usage.owners;
        users.administrators += usage.administrators;
        users.staff += usage.staff;
        users.endUsers += usage.endUsers;
        users.online += usage.onlineUsers;
        presenceTracking ||= usage.presenceTracking;
        if (usage.lastActivityAt && (!lastActivityAt || usage.lastActivityAt > lastActivityAt)) lastActivityAt = usage.lastActivityAt;
      }

      const teamOnline = snapshot.serviceUsers
        .filter((user) => serviceIds.has(user.serviceId) && user.active && user.email && !END_USER_ROLE.test(user.role))
        .filter((user) => {
          const seen = user.lastSeenAt ? Date.parse(user.lastSeenAt) : NaN;
          return Number.isFinite(seen) && now - seen <= ONLINE_MS;
        })
        .map((user) => {
          const service = services.find((item) => item.id === user.serviceId);
          return { email: user.email, role: user.role, companyName: companyName(service?.tenantId ?? null) };
        });

      return {
        id: project.id,
        name: project.name,
        accent: project.accent,
        url: project.url,
        availability: services.some((service) => service.availabilityStatus === "offline" || service.availabilityStatus === "erro") ? "com_falha" : project.availability,
        clients,
        monthlyTotal: services.reduce((sum, service) => sum + (service.monthlyFee ?? 0), 0),
        plans: [...planCounts.entries()].map(([tier, count]) => ({ label: PLAN_LABELS[tier], count })),
        users,
        presenceTracking,
        teamOnline,
        blocked: clients.filter((client) => client.blocked).length,
        lastActivityAt,
      };
    });
}

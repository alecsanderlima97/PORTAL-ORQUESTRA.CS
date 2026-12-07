"use client";

import { useState, type CSSProperties } from "react";
import type { SystemBuilding } from "@/lib/system-buildings";
import styles from "./system-city.module.css";

const ACCENT: Record<string, string> = {
  wood: "#d1a06a",
  teal: "#3fc6b8",
  olive: "#b4c45e",
  green: "#4fcf84",
  graphite: "#9eb0c4",
  rose: "#ec92b6",
  wine: "#d4607c",
  denim: "#6a9df0",
  slate: "#86a5c2",
};

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function Building({ building, active, onSelect }: { building: SystemBuilding; active: boolean; onSelect: () => void }) {
  const floors = Math.min(9, 3 + building.clients.length);
  const windows = floors * 3;
  const lit = Math.min(windows, building.users.online);
  return (
    <button
      type="button"
      className={styles.building}
      data-active={active || undefined}
      data-alert={building.availability === "com_falha" || building.blocked > 0 || undefined}
      style={{ "--accent": ACCENT[building.accent] ?? "#9eb0c4", "--floors": floors } as CSSProperties}
      onClick={onSelect}
      aria-pressed={active}
      aria-label={`${building.name}: ${building.clients.length} cliente(s), ${building.users.online} online`}
    >
      <span className={styles.tower}>
        {Array.from({ length: windows }, (_, index) => <i key={index} data-lit={index >= windows - lit || undefined} />)}
      </span>
      <span className={styles.name}>{building.name.replace(/^Orquestra /, "")}</span>
      <span className={styles.count}>{building.clients.length} cliente{building.clients.length === 1 ? "" : "s"}</span>
    </button>
  );
}

export function SystemCity({ buildings }: { buildings: SystemBuilding[] }) {
  const [selectedId, setSelectedId] = useState(buildings.find((item) => item.clients.length)?.id ?? buildings[0]?.id);
  const selected = buildings.find((item) => item.id === selectedId) ?? null;

  return (
    <section className={styles.wrap} aria-labelledby="system-city-title">
      <header className={styles.head}>
        <div>
          <h2 id="system-city-title">Cidade dos sistemas</h2>
          <p>Um prédio por sistema. Janelas acesas são pessoas usando agora.</p>
        </div>
      </header>
      <div className={styles.layout}>
        <div className={styles.skyline} role="group" aria-label="Sistemas">
          {buildings.map((building) => (
            <Building key={building.id} building={building} active={building.id === selectedId} onSelect={() => setSelectedId(building.id)} />
          ))}
        </div>

        {selected ? (
          <aside className={styles.detail} aria-live="polite">
            <h3>{selected.name}</h3>
            <p className={styles.sub}>
              {selected.availability === "com_falha" ? "Algum cliente com o sistema fora do ar" : "Sistema no ar"}
              {selected.url ? <> · <a href={selected.url} target="_blank" rel="noreferrer">abrir</a></> : null}
            </p>
            <dl className={styles.metrics}>
              <div><dt>Clientes</dt><dd>{selected.clients.length}</dd></div>
              <div><dt>Mensal</dt><dd>{money(selected.monthlyTotal)}</dd></div>
              <div><dt>Online agora</dt><dd>{selected.presenceTracking ? selected.users.online : "—"}</dd></div>
              <div><dt>Bloqueados</dt><dd>{selected.blocked}</dd></div>
            </dl>

            <h4>Usuários</h4>
            {selected.users.total ? (
              <p className={styles.line}>
                {selected.users.owners} proprietário(s) · {selected.users.administrators} admin · {selected.users.staff} equipe · {selected.users.endUsers} usuário(s) final(is)
              </p>
            ) : <p className={styles.muted}>O sistema ainda não enviou o resumo de usuários.</p>}
            {!selected.presenceTracking && selected.users.total ? <p className={styles.muted}>Este sistema ainda não informa quem está online.</p> : null}

            {selected.teamOnline.length ? (
              <>
                <h4>Equipe online agora</h4>
                <ul className={styles.list}>
                  {selected.teamOnline.map((user) => <li key={`${user.email}-${user.companyName}`}><strong>{user.email}</strong><span>{user.role} · {user.companyName}</span></li>)}
                </ul>
              </>
            ) : null}

            <h4>Planos</h4>
            {selected.plans.length ? <p className={styles.line}>{selected.plans.map((plan) => `${plan.count} ${plan.label}`).join(" · ")}</p> : <p className={styles.muted}>Nenhum cliente cadastrado neste sistema.</p>}

            {selected.clients.length ? (
              <>
                <h4>Clientes</h4>
                <ul className={styles.list}>
                  {selected.clients.map((client) => (
                    <li key={client.serviceId} data-alert={client.blocked || undefined}>
                      <strong>{client.companyName}</strong>
                      <span>{client.monthlyFee == null ? "Sem preço" : money(client.monthlyFee)} · {client.planLabel} · {client.blocked ? "bloqueado" : client.subscriptionStatus.replaceAll("_", " ")}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
            <p className={styles.note}>Usuários finais aparecem só como número. E-mails só da equipe dos clientes.</p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

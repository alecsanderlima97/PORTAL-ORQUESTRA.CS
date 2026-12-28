import { PortalLanding } from "@/components/portal-landing";
import { SiteInicio } from "@/components/site/inicio";
import { sistemasDoSite } from "@/components/site/sistemas";
import styles from "./holographic-preview.module.css";

export default async function Home({ searchParams }: { searchParams: Promise<{ efeito?: string }> }) {
  const { efeito } = await searchParams;
  // A página anterior continua disponível só neste endereço de comparação.
  if (efeito === "holografico") return <div className={styles.preview}><PortalLanding /></div>;
  return <SiteInicio sistemas={sistemasDoSite} />;
}

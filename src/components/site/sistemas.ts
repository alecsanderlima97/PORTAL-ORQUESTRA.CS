import { deployedProjects } from "@/lib/portal-data";

export type SistemaDoSite = { nome: string; imagem: string; tipo?: "foto" | "tela"; descricao: string; url: string | null };

// Nome curto, texto e imagem do astrolábio. O endereço vem do catálogo do portal (portal-data), que é a fonte única.
const vitrine: (Omit<SistemaDoSite, "url"> & { id: string })[] = [
  { id: "sistema-serraria", nome: "Mad360", imagem: "mad360", descricao: "Serraria e indústria: estoque, produção e rotina da madeira." },
  { id: "orquestra-frotas", nome: "Frotas", imagem: "frotas", tipo: "foto", descricao: "Fretes, combustível, manutenção e motoristas no mesmo painel." },
  { id: "orquestracs-face-id", nome: "Face ID", imagem: "face-id", descricao: "Registro de ponto, jornadas e acompanhamento de equipes." },
  { id: "orquestra-fit", nome: "Fit", imagem: "fit", descricao: "Alunos, treinos, professores e financeiro da academia." },
  { id: "orquestra-auto-detail", nome: "Auto Detail", imagem: "auto-detail", descricao: "Agenda e ordens de serviço para estética automotiva." },
  { id: "orquestra-hub", nome: "Hub", imagem: "hub", descricao: "Contas, fornecedores, compras e decisões da empresa." },
  { id: "orquestra-studio", nome: "Studio", imagem: "studio", descricao: "Agenda e relacionamento com clientes para salões e studios." },
  { id: "orquestra-blend", nome: "Blend", imagem: "blend", descricao: "Vendas, comandas, estoque e caixa de bares e adegas." },
  { id: "orquestra-moda", nome: "Moda", imagem: "moda", descricao: "Catálogo, atendimento e vendas para lojas de roupa." },
  { id: "orquestra-one", nome: "One", imagem: "one", tipo: "tela", descricao: "Agenda, serviços e financeiro para quem trabalha por conta própria." },
];

export const sistemasDoSite: SistemaDoSite[] = vitrine.map(({ id, ...sistema }) => ({
  ...sistema,
  url: deployedProjects.find((projeto) => projeto.id === id)?.url ?? null,
}));

/*
 * Manual dos agentes: o que cada um faz de verdade hoje.
 * real = rotina automática no servidor (cron de hora em hora ou botão "Rodar agentes").
 * sob_demanda = trabalho feito quando há um pedido (pela equipe ou por uma sessão de produção), registrado na sede.
 * depende_config = código pronto, mas desligado até a configuração (variáveis de ambiente) existir.
 */
export type ManualKind = "real" | "sob_demanda" | "depende_config";
export type ManualAgent = { name: string; floor: string; role: string; kind: ManualKind; does: string; source: string };

export const MANUAL_KIND_LABEL: Record<ManualKind, string> = { real: "Rotina real", sob_demanda: "Sob demanda", depende_config: "Depende de configuração" };

export const AGENTS_MANUAL: ManualAgent[] = [
  { name: "Bia", floor: "Recepção", role: "Recepção", kind: "real", does: "Atende o rádio da sede: responde com o último resultado das rotinas e registra pedidos no andar certo.", source: "Rádio da sede (IA da OpenAI se houver chave; regras por palavra-chave sem ela)" },
  { name: "Gil", floor: "Recepção", role: "Portaria", kind: "real", does: "Confere quem entrou em cada sistema, no Portal e nos sites.", source: "Registros de acesso do Portal" },
  { name: "Davi", floor: "Relacionamento", role: "Carteira de clientes", kind: "real", does: "Aponta clientes ativos sem sistema ativo e sistemas ativos sem cliente.", source: "Cadastro de empresas e serviços" },
  { name: "Ana", floor: "Relacionamento", role: "Suporte", kind: "real", does: "Recebe os chamados abertos pelos clientes no portal e separa os que estão sem resposta.", source: "Chamados do Portal" },
  { name: "Rui", floor: "Relacionamento", role: "Pós-venda", kind: "real", does: "Separa clientes com sistema sem uso há mais de 14 dias para contato.", source: "Uso registrado de cada sistema" },
  { name: "Ema", floor: "Relacionamento", role: "E-mails", kind: "depende_config", does: "Lê (somente leitura) a caixa de entrada e conta mensagens não lidas por assunto. Não guarda o conteúdo.", source: "Gmail, quando as credenciais forem configuradas no servidor" },
  { name: "Clara", floor: "Financeiro", role: "Cobrança", kind: "real", does: "Separa as mensalidades que vencem em até 5 dias.", source: "Cobranças registradas" },
  { name: "Otto", floor: "Financeiro", role: "Conciliação", kind: "real", does: "Confere pagamentos dos últimos 7 dias e cobranças paradas em processamento.", source: "Cobranças registradas" },
  { name: "Bento", floor: "Financeiro", role: "Inadimplência", kind: "real", does: "Acompanha cobranças em atraso e acessos bloqueados.", source: "Cobranças e situação dos contratos" },
  { name: "Kai", floor: "Automação", role: "Integrações", kind: "real", does: "Confere a última sincronização de cada sistema com o Portal.", source: "Resumo de uso enviado pelos sistemas" },
  { name: "Ivo", floor: "Automação", role: "Monitoramento", kind: "real", does: "Abre cada sistema publicado e mede o tempo de resposta.", source: "Acesso direto aos endereços publicados" },
  { name: "Lis", floor: "Automação", role: "Relatórios", kind: "real", does: "Monta o resumo do dia com o que os outros agentes encontraram.", source: "Resultados das outras rotinas" },
  { name: "Teo", floor: "Consultoria", role: "Diagnóstico", kind: "sob_demanda", does: "Diagnóstico de processos do cliente, a partir de um pedido na sede.", source: "Pedidos da sede" },
  { name: "Sol", floor: "Consultoria", role: "Propostas", kind: "sob_demanda", does: "Propostas e orçamentos, a partir de um pedido na sede.", source: "Pedidos da sede" },
  { name: "Iara", floor: "Consultoria", role: "Processos", kind: "sob_demanda", does: "Desenho de fluxos de trabalho, a partir de um pedido na sede.", source: "Pedidos da sede" },
  { name: "Rafa", floor: "Marketing", role: "Direção", kind: "sob_demanda", does: "Recebe pedidos do estúdio e escolhe a história de cada reel.", source: "Estúdio de marketing" },
  { name: "Nina", floor: "Marketing", role: "Roteiro", kind: "sob_demanda", does: "Narração e charge de cada reel.", source: "Banco de histórias" },
  { name: "Bel", floor: "Marketing", role: "Design e animação", kind: "sob_demanda", does: "Cena 3D, canvas e animações.", source: "Sessão de produção" },
  { name: "Caio", floor: "Marketing", role: "Imagens", kind: "sob_demanda", does: "Gera e recorta imagens, só com custo aprovado.", source: "Sessão de produção" },
  { name: "Dante", floor: "Marketing", role: "Narração", kind: "sob_demanda", does: "Grava vozes e mede o tempo das palavras.", source: "Sessão de produção" },
  { name: "Lara", floor: "Marketing", role: "Apresentação", kind: "sob_demanda", does: "Personagens que falam com quem assiste.", source: "Sessão de produção" },
  { name: "Beto", floor: "Marketing", role: "Edição", kind: "sob_demanda", does: "Monta, legenda e finaliza o reel.", source: "Sessão de produção" },
  { name: "Zeca", floor: "Marketing", role: "Publicação", kind: "depende_config", does: "Publica o reel aprovado no Instagram depois do seu clique.", source: "API do Instagram, quando o token for configurado no servidor" },
  { name: "Íris", floor: "Design", role: "Direção de arte", kind: "sob_demanda", does: "Cores, fontes e estilo de cada marca, a partir de um pedido.", source: "Pedidos da sede" },
  { name: "Duda", floor: "Design", role: "Imagens", kind: "sob_demanda", does: "Imagens para sites, com custo aprovado antes.", source: "Pedidos da sede" },
  { name: "Vini", floor: "Design", role: "Vídeos", kind: "sob_demanda", does: "Vídeos curtos para clientes.", source: "Pedidos da sede" },
  { name: "Gabi", floor: "Design", role: "Interfaces", kind: "sob_demanda", does: "Revisão de telas, contraste e acessibilidade.", source: "Pedidos da sede" },
  { name: "Max", floor: "Comercial", role: "Prospecção", kind: "real", does: "Acompanha o funil: oportunidades abertas, valor potencial e as sem próxima tarefa.", source: "Oportunidades cadastradas" },
  { name: "Eva", floor: "Comercial", role: "Qualificação", kind: "real", does: "Prioriza tarefas comerciais atrasadas e da semana.", source: "Oportunidades cadastradas" },
];

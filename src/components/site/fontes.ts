import { Caveat, Red_Hat_Display, Red_Hat_Text } from "next/font/google";

// Servidas pelo próprio portal (next/font): o visitante não faz pedido ao Google.
export const titulo = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--f-titulo" });
export const texto = Red_Hat_Text({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-texto" });
/** Letra de mão dos recados que flutuam na abertura; só é usada dentro do 3D. */
export const mao = Caveat({ subsets: ["latin"], weight: ["600"], variable: "--f-mao", preload: false });

import { fetchJSON } from "@/lib/http";

export const UF: Record<string, { sigla: string; nome: string }> = {
  "11": { sigla: "RO", nome: "Rondônia" },
  "12": { sigla: "AC", nome: "Acre" },
  "13": { sigla: "AM", nome: "Amazonas" },
  "14": { sigla: "RR", nome: "Roraima" },
  "15": { sigla: "PA", nome: "Pará" },
  "16": { sigla: "AP", nome: "Amapá" },
  "17": { sigla: "TO", nome: "Tocantins" },
  "21": { sigla: "MA", nome: "Maranhão" },
  "22": { sigla: "PI", nome: "Piauí" },
  "23": { sigla: "CE", nome: "Ceará" },
  "24": { sigla: "RN", nome: "Rio Grande do Norte" },
  "25": { sigla: "PB", nome: "Paraíba" },
  "26": { sigla: "PE", nome: "Pernambuco" },
  "27": { sigla: "AL", nome: "Alagoas" },
  "28": { sigla: "SE", nome: "Sergipe" },
  "29": { sigla: "BA", nome: "Bahia" },
  "31": { sigla: "MG", nome: "Minas Gerais" },
  "32": { sigla: "ES", nome: "Espírito Santo" },
  "33": { sigla: "RJ", nome: "Rio de Janeiro" },
  "35": { sigla: "SP", nome: "São Paulo" },
  "41": { sigla: "PR", nome: "Paraná" },
  "42": { sigla: "SC", nome: "Santa Catarina" },
  "43": { sigla: "RS", nome: "Rio Grande do Sul" },
  "50": { sigla: "MS", nome: "Mato Grosso do Sul" },
  "51": { sigla: "MT", nome: "Mato Grosso" },
  "52": { sigla: "GO", nome: "Goiás" },
  "53": { sigla: "DF", nome: "Distrito Federal" },
};

/** Removes accents, spaces and anything but letters, as the API expects. */
export function normalizeName(raw: string) {
  return raw
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z]/g, "")
    .toLowerCase();
}

export function decadeLabel(periodo: string) {
  if (periodo === "1930[") return "antes de 1930";
  const m = /\[(\d{4}),(\d{4})\[/.exec(periodo);
  return m ? `${m[1]}s` : periodo;
}

export interface NameHistory {
  name: string;
  decades: { label: string; frequency: number }[];
  total: number;
}

export interface NameByUf {
  code: string;
  frequency: number;
  population: number;
  per100k: number;
}

const BASE = "https://servicodados.ibge.gov.br/api/v2/censos/nomes";

export async function fetchHistory(name: string, signal?: AbortSignal): Promise<NameHistory | null> {
  const data = await fetchJSON<Array<{ nome: string; res: { periodo: string; frequencia: number }[] }>>(`${BASE}/${encodeURIComponent(name)}`, { signal });
  if (!data.length) return null;
  const decades = data[0].res.map((r) => ({ label: decadeLabel(r.periodo), frequency: r.frequencia }));
  return { name: data[0].nome, decades, total: decades.reduce((a, d) => a + d.frequency, 0) };
}

export async function fetchByUf(name: string, signal?: AbortSignal): Promise<NameByUf[]> {
  const data = await fetchJSON<Array<{ localidade: string; res: { populacao: number; frequencia: number; proporcao: number }[] }>>(
    `${BASE}/${encodeURIComponent(name)}?groupBy=UF`,
    { signal },
  );
  return data
    .map((d) => ({ code: d.localidade, frequency: d.res[0]?.frequencia ?? 0, population: d.res[0]?.populacao ?? 0, per100k: d.res[0]?.proporcao ?? 0 }))
    .filter((d) => UF[d.code]);
}

export async function fetchRanking(signal?: AbortSignal) {
  const data = await fetchJSON<Array<{ res: { nome: string; frequencia: number; ranking: number }[] }>>(`${BASE}/ranking`, { signal });
  return data[0]?.res ?? [];
}

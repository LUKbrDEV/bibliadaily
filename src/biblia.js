import { VERSOES } from '../assets/biblias';
import { NOMES, ordemLivros } from './livros';

const cache = {};

export function listarVersoes() {
  return VERSOES;
}

export function infoVersao(id) {
  return VERSOES.find((v) => v.id === id) || VERSOES[0];
}

export function carregarVersao(id) {
  const info = infoVersao(id);
  if (!info) return null;
  if (!cache[info.id]) cache[info.id] = info.carregar();
  return cache[info.id];
}

// Livros que existem na versão, na ordem da tradição escolhida
export function livrosDisponiveis(versaoId, tradicao) {
  const dados = carregarVersao(versaoId);
  if (!dados) return [];
  return ordemLivros(tradicao).filter((c) => dados[c]);
}

export function nomeLivro(codigo) {
  return NOMES[codigo] || codigo;
}

export function capitulo(versaoId, livro, cap) {
  const dados = carregarVersao(versaoId);
  return dados?.[livro]?.[cap - 1] || [];
}

// "PRO 3:5-6" -> { livro, cap, ini, fim }
export function lerRef(ref) {
  const m = ref.match(/^(\w{3}) (\d+):(\d+)(?:-(\d+))?$/);
  if (!m) return null;
  return { livro: m[1], cap: +m[2], ini: +m[3], fim: +(m[4] || m[3]) };
}

export function textoRef(versaoId, ref) {
  const r = typeof ref === 'string' ? lerRef(ref) : ref;
  if (!r) return null;
  const versos = capitulo(versaoId, r.livro, r.cap);
  const partes = [];
  for (let v = r.ini; v <= r.fim; v++) if (versos[v - 1]) partes.push(versos[v - 1]);
  if (!partes.length) return null;
  return partes.join(' ');
}

export function referenciaLegivel(ref) {
  const r = typeof ref === 'string' ? lerRef(ref) : ref;
  if (!r) return '';
  const versos = r.fim > r.ini ? `${r.ini}-${r.fim}` : `${r.ini}`;
  return `${nomeLivro(r.livro)} ${r.cap}:${versos}`;
}

function semAcento(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export function buscar(versaoId, termo, limite = 100) {
  const dados = carregarVersao(versaoId);
  const t = semAcento(termo.trim());
  if (!dados || t.length < 3) return [];
  const res = [];
  for (const livro of ordemLivros('catolica')) {
    const caps = dados[livro];
    if (!caps) continue;
    for (let c = 0; c < caps.length; c++) {
      const vs = caps[c];
      for (let v = 0; v < vs.length; v++) {
        if (vs[v] && semAcento(vs[v]).includes(t)) {
          res.push({ livro, cap: c + 1, ini: v + 1, fim: v + 1, texto: vs[v] });
          if (res.length >= limite) return res;
        }
      }
    }
  }
  return res;
}

export function refParaString(r) {
  return r.fim > r.ini ? `${r.livro} ${r.cap}:${r.ini}-${r.fim}` : `${r.livro} ${r.cap}:${r.ini}`;
}

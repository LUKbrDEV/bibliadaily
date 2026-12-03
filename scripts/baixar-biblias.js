// Baixa as versões livres da Bíblia no eBible.org e converte para JSON do app.
// Uso (na pasta do projeto):  node scripts/baixar-biblias.js
// Precisa do Node 18 ou mais novo.

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Descompacta um .zip em memória (sem precisar de programas externos)
function lerZip(buf) {
  let fim = buf.length - 22;
  while (fim >= 0 && buf.readUInt32LE(fim) !== 0x06054b50) fim--;
  if (fim < 0) throw new Error('zip inválido');
  const total = buf.readUInt16LE(fim + 10);
  let p = buf.readUInt32LE(fim + 16);
  const arquivos = {};
  for (let i = 0; i < total; i++) {
    const metodo = buf.readUInt16LE(p + 10);
    const tamComp = buf.readUInt32LE(p + 20);
    const tamNome = buf.readUInt16LE(p + 28);
    const tamExtra = buf.readUInt16LE(p + 30);
    const tamCom = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + tamNome);
    const ini = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const dados = buf.subarray(ini, ini + tamComp);
    arquivos[nome] = () => (metodo === 0 ? dados : zlib.inflateRawSync(dados));
    p += 46 + tamNome + tamExtra + tamCom;
  }
  return arquivos;
}

const VERSOES = [
  {
    id: 'blivre', ebible: 'porbr2018', sigla: 'BLIVRE', nome: 'Bíblia Livre',
    credito: 'Bíblia Livre (BLIVRE), Copyright © 2018 Diego Santos, Mario Sérgio e Marco Teles. Licença Creative Commons BY 3.0 Brasil. Fonte: ebible.org/porbr2018',
  },
  {
    id: 'onbv', ebible: 'poronbv', sigla: 'ONBV', nome: 'Open Nova Bíblia Viva',
    credito: 'Biblica® Open Nova Bíblia Viva™, Copyright © 2007, 2010 by Biblica, Inc. Licença Creative Commons BY-SA 4.0. A obra original está disponível gratuitamente em www.biblica.com e open.bible. "Biblica" é marca registrada da Biblica, Inc. Usado com permissão.',
  },
  {
    id: 'bpm', ebible: 'porbrbsl', sigla: 'BPM', nome: 'Bíblia Portuguesa Mundial',
    credito: 'Bíblia Portuguesa Mundial (BPM) — domínio público. Fonte: ebible.org/porbrbsl',
  },
  {
    id: 'blt', ebible: 'porblt', sigla: 'BLT', nome: 'Bíblia Livre Para Todos (NT)',
    credito: 'Bíblia Livre Para Todos (BLT), Copyright © 2022 Free Bible Ministry, Inc. Licença Creative Commons BY-SA 4.0. Fonte: ebible.org/porblt',
  },
];

const PASTA_SAIDA = path.join(__dirname, '..', 'assets', 'biblias');
const LINHA = /^([0-9A-Z]{3})\s+(\d+):(\d+)\s+(.*)$/;

function limpar(t) {
  return t.replace(/[¶]/g, '').replace(/\s+/g, ' ').trim();
}

async function baixarVersao(v) {
  const url = `${process.env.EBIBLE_BASE || 'https://ebible.org/Scriptures'}/${v.ebible}_vpl.zip`;
  console.log(`\n→ ${v.nome}: baixando ${url}`);
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const buf = Buffer.from(await resp.arrayBuffer());

  const zip = lerZip(buf);
  const nomes = Object.keys(zip).filter((n) => n.toLowerCase().endsWith('.txt'));
  const txt = nomes.find((n) => /_vpl\.txt$/i.test(n)) || nomes[0];
  if (!txt) throw new Error('arquivo .txt (VPL) não encontrado no zip');

  const dados = {};
  let total = 0;
  for (const linha of zip[txt]().toString('utf8').split(/\r?\n/)) {
    const m = linha.match(LINHA);
    if (!m) continue;
    const [, livro, c, vs, texto] = m;
    const cap = +c, ver = +vs;
    if (ver < 1 || !texto.trim()) continue;
    dados[livro] ??= [];
    dados[livro][cap - 1] ??= [];
    dados[livro][cap - 1][ver - 1] = limpar(texto);
    total++;
  }
  // preenche buracos (capítulos/versos ausentes) para o JSON ficar válido
  for (const livro of Object.keys(dados)) {
    dados[livro] = Array.from(dados[livro], (cap) => Array.from(cap || [], (t) => t || ''));
  }

  if (total < 1000) throw new Error(`poucos versículos lidos (${total}); formato inesperado`);

  fs.writeFileSync(path.join(PASTA_SAIDA, `${v.id}.json`), JSON.stringify(dados));
  const deutero = ['TOB', 'JDT', '1MA', '2MA', 'WIS', 'SIR', 'BAR'].filter((l) => dados[l]);
  console.log(`  ✓ ${total} versículos, ${Object.keys(dados).length} livros` +
    (deutero.length ? `, deuterocanônicos: ${deutero.join(', ')}` : ', sem deuterocanônicos'));
  return true;
}

(async () => {
  fs.mkdirSync(PASTA_SAIDA, { recursive: true });
  const ok = [];
  for (const v of VERSOES) {
    try {
      if (await baixarVersao(v)) ok.push(v);
    } catch (e) {
      console.log(`  ✗ falhou (${e.message}) — essa versão vai ficar de fora`);
    }
  }

  const linhas = ok.map((v) =>
    `  { id: ${JSON.stringify(v.id)}, sigla: ${JSON.stringify(v.sigla)}, nome: ${JSON.stringify(v.nome)}, credito: ${JSON.stringify(v.credito)}, carregar: () => require('./${v.id}.json') },`);
  fs.writeFileSync(path.join(PASTA_SAIDA, 'index.js'),
    `// Gerado por scripts/baixar-biblias.js — não edite à mão.\nexport const VERSOES = [\n${linhas.join('\n')}\n];\n`);

  console.log(`\nPronto: ${ok.length} versão(ões) salvas em assets/biblias.`);
})();

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const read = (file) => fs.readFileSync(path.join(publicDir, file), "utf8");

function projectCards(html) {
  return [...html.matchAll(/<article class="project-card">([\s\S]*?)<\/article>/g)].map(
    ([, card]) => card,
  );
}

function linksIn(html) {
  return [...html.matchAll(/\bhref="([^"]+)"/g)].map(([, href]) => href);
}

function colorFromToken(tokens, name) {
  const match = tokens.match(new RegExp(`--${name}\\s*:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  assert.ok(match, `token --${name} deve existir como cor hexadecimal de 6 dígitos`);
  return match[1];
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("robots.txt e sitemap XML são entregues como arquivos SEO na raiz do build", () => {
  const robots = read("robots.txt");
  const sitemap = read("sitemap.xml");

  assert.match(robots, /^User-agent: \*/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/tecnocivismo\.com\.br\/sitemap\.xml$/m);
  assert.doesNotMatch(robots, /<html\b/i);
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);

  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual(locations, ["https://tecnocivismo.com.br/"]);
  assert.equal([...sitemap.matchAll(/<url>/g)].length, 1);
});

test("canonical e URL Open Graph usam o domínio primário do Portal", () => {
  const html = read("index.html");
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)].map(([, url]) => url);
  const openGraphUrls = [...html.matchAll(/<meta\s+property="og:url"\s+content="([^"]+)"/g)].map(([, url]) => url);

  assert.deepEqual(canonicals, ["https://tecnocivismo.com.br/"]);
  assert.deepEqual(openGraphUrls, canonicals);
});

test("cada cartão aponta ao site e ao repositório corretos do projeto", () => {
  const cards = projectCards(read("index.html"));
  const expected = [
    { heading: "Entende lei.", site: "https://leis.tecnocivismo.com.br/", repo: "https://github.com/tecnocivismo/entende-leis" },
    { heading: "Mapa Cidadão", site: "https://mapa-cidadao.tecnocivismo.com.br/", repo: "https://github.com/tecnocivismo/mapa-cidadao" },
    { heading: "Entende-Contas", site: "https://contas.tecnocivismo.com.br/", repo: "https://github.com/tecnocivismo/entende-contas" },
    { heading: "Retrato Cidadão", site: "https://retrato-cidadao.tecnocivismo.com.br/", repo: "https://github.com/tecnocivismo/retrato-cidadao" },
    { heading: "Igrejas de Pinheiro", site: "https://igrejas.tecnocivismo.com.br/", repo: "https://github.com/tecnocivismo/igrejas-pinheiro" },
  ];

  assert.equal(cards.length, expected.length);
  for (const project of expected) {
    const card = cards.find((candidate) => candidate.includes(`<h3>${project.heading}</h3>`));
    assert.ok(card, `cartão de ${project.heading} deve existir`);
    const hrefs = linksIn(card);
    assert.ok(hrefs.includes(project.site), `site de ${project.heading} deve estar correto`);
    assert.ok(hrefs.includes(project.repo), `repositório de ${project.heading} deve estar correto`);
  }
});

test("tokens do Portal mantêm contraste mínimo para texto, texto secundário e foco", () => {
  const tokens = read("static/design-tokens.css");
  const background = colorFromToken(tokens, "tc-color-bg");
  const surface = colorFromToken(tokens, "tc-color-surface");
  const text = colorFromToken(tokens, "tc-color-text");
  const muted = colorFromToken(tokens, "tc-color-text-muted");
  const focus = colorFromToken(tokens, "tc-color-focus");

  assert.ok(contrastRatio(text, background) >= 4.5, "texto normal deve atingir 4,5:1 no fundo da página");
  assert.ok(contrastRatio(text, surface) >= 4.5, "texto normal deve atingir 4,5:1 na superfície dos cartões");
  assert.ok(contrastRatio(muted, background) >= 4.5, "texto secundário deve atingir 4,5:1 no fundo da página");
  assert.ok(contrastRatio(muted, surface) >= 4.5, "texto secundário deve atingir 4,5:1 na superfície dos cartões");
  assert.ok(contrastRatio(focus, background) >= 3, "indicador de foco deve atingir 3:1 sobre o fundo da página");
  assert.ok(contrastRatio(focus, surface) >= 3, "indicador de foco deve atingir 3:1 sobre a superfície dos cartões");
  assert.match(tokens, /--tc-focus-width\s*:\s*[^;]+;/);
  assert.match(tokens, /--tc-focus-offset\s*:\s*[^;]+;/);
  assert.match(tokens, /--tc-font-ui\s*:\s*[^;]+;/);
  assert.match(tokens, /--tc-space-(?:1|2|3|4|6|8|10)\s*:\s*[^;]+;/);
});

test("âncoras internas e assets locais da homepage resolvem no build", () => {
  const html = read("index.html");
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id));
  const base = "https://tecnocivismo.com.br/";

  for (const [, href] of html.matchAll(/\bhref="([^"]+)"/g)) {
    const url = new URL(href, base);
    if (url.origin !== new URL(base).origin) continue;
    if (url.hash && url.pathname === "/") {
      assert.ok(ids.has(decodeURIComponent(url.hash.slice(1))), `âncora local ausente: ${href}`);
    }
    if (url.pathname !== "/") {
      const file = path.join(publicDir, decodeURIComponent(url.pathname).replace(/^\/+/, ""));
      assert.ok(fs.existsSync(file), `destino local ausente: ${href}`);
    }
  }

  for (const [, src] of html.matchAll(/\bsrc="([^"]+)"/g)) {
    const url = new URL(src, base);
    if (url.origin !== new URL(base).origin) continue;
    const file = path.join(publicDir, decodeURIComponent(url.pathname).replace(/^\/+/, ""));
    assert.ok(fs.existsSync(file), `asset local ausente: ${src}`);
  }
});

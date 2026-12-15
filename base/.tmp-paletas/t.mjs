const URL_CDN = /^https:\/\/cdn\.jsdelivr\.net\/gh\/[^/]+\/[^/@]+@[^/]+\/dist\/cdn\/([^"'\s)]+)/g;
const t = 'import "https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@0123456789abcdef0123456789abcdef01234567/dist/cdn/lib/zod.min.mjs";\n';
console.log([...t.matchAll(URL_CDN)].map((m) => m[1]));

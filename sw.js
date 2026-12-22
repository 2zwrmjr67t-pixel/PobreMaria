// Funcionamento sem internet do Pobre Maria.
// Página e receitas: busca a versão nova na rede; sem rede (ou lenta demais), usa a guardada.
// Assim uma receita corrigida aparece na próxima abertura, sem trocar número de versão aqui.
const PREFIXO="pobre-maria-", CACHE=PREFIXO+"v1", ESPERA=3000;
const BASE=new URL("./",self.location).href;
const PAGINA=BASE+"index.html";
const NUCLEO=["index.html","receitas.js","manifest.json","apple-touch-icon.png","icon-192.png",
  "fontes/cormorant.woff2","fontes/cormorant-italico.woff2","fontes/source-serif.woff2","fontes/source-serif-italico.woff2"].map(x=>BASE+x);

self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(NUCLEO.map(u=>new Request(u,{cache:"no-cache"})));
  await self.skipWaiting();
})()));

self.addEventListener("activate",e=>e.waitUntil((async()=>{
  // O domínio é dividido com outros projetos: só apaga caches deste app
  for(const k of await caches.keys()) if(k.startsWith(PREFIXO)&&k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// A página manda a lista de fotos; baixa uma por vez só as que faltam
self.addEventListener("message",e=>{
  if(!e.data||e.data.tipo!=="fotos") return;
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    for(const f of e.data.lista){
      const u=new URL(f,BASE).href;
      if(!u.startsWith(BASE)||await c.match(u)) continue;
      try{const r=await fetch(u);if(r.ok)await c.put(u,r)}catch(x){return} // caiu a rede: continua na próxima abertura
    }
  })());
});

// O GitHub Pages manda guardar tudo por 10 min; sem isto o navegador reusa a receita antiga sem perguntar aqui
function semMemoria(r){
  const h=new Headers(r.headers);h.set("cache-control","no-store");
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
}

let lentaAte=0; // a página já esperou a rede: as receitas não esperam de novo
async function redePrimeiro(e,chave){
  const c=await caches.open(CACHE);
  const rede=fetch(chave,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(chave,r.clone());return r});
  e.waitUntil(rede.catch(()=>{}));
  const guardada=await c.match(chave);
  if(!guardada) return semMemoria(await rede);
  const limite=new Promise(ok=>setTimeout(()=>{lentaAte=Date.now()+1e4;ok()},Date.now()<lentaAte?0:ESPERA));
  const r=await Promise.race([rede.catch(()=>null),limite]);
  if(r&&r.ok) lentaAte=0;
  return semMemoria(r&&r.ok?r:guardada);
}

// Mostra a guardada na hora e confere em segundo plano se a foto foi trocada
async function guardadaPrimeiro(e,confere){
  const c=await caches.open(CACHE), g=await c.match(e.request.url);
  const rede=()=>fetch(e.request.url,{cache:confere&&g?"no-cache":"default"}).then(async r=>{if(r.ok)await c.put(e.request.url,r.clone());return r});
  if(!g) return rede();
  if(confere) e.waitUntil(rede().catch(()=>{}));
  return g;
}

self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||!u.href.startsWith(BASE)) return;
  const cam=(u.origin+u.pathname).slice(BASE.length);
  if(cam===""||cam==="index.html") return e.respondWith(redePrimeiro(e,PAGINA));
  if(cam==="receitas.js"||cam==="manifest.json") return e.respondWith(redePrimeiro(e,BASE+cam));
  if(/^(fotos|videos)\/.+\.jpg$/.test(cam)) return e.respondWith(guardadaPrimeiro(e,true));
  if(/^fontes\/|^[^/]+\.png$/.test(cam)) return e.respondWith(guardadaPrimeiro(e,false));
  // Vídeos e versões antigas (/v1, /v2) seguem direto para a rede
});

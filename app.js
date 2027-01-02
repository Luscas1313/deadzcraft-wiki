/* Wiki do Dead Z Craft. Cada texto é um par [português, inglês]; l escolhe qual aparece. */
{
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("dzc-" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("dzc-" + k, JSON.stringify(v)); } catch { } } };
  let l = store.get("lang", /^pt/i.test(navigator.language) ? 0 : 1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const t = p => p == null ? "" : esc(Array.isArray(p) ? p[l] : p);
  const para = p => t(p).split(/\n\n+/).map(x => `<p>${x.replace(/\n/g, "<br>")}</p>`).join("");
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const num = n => n.toLocaleString(l ? "en-US" : "pt-BR");
  const U = {
    tabs: { inicio: ["Início", "Home"], infectados: ["Infectados", "Infected"], comercio: ["Comércio", "Traders"], armas: ["Armas", "Weapons"], luas: ["Luas", "Moons"], itens: ["Itens", "Items"], receitas: ["Receitas", "Recipes"], lugares: ["Lugares", "Places"], missoes: ["Missões", "Missions"], guia: ["Guia", "Guide"], atualizacoes: ["Atualizações", "Updates"] },
    type: { common: ["Comum", "Common"], armor: ["Blindado", "Armored"], brute: ["Bruto", "Brute"], rad: ["Radioativo", "Radioactive"], special: ["Especial", "Special"], below: ["Subterrâneo", "Underground"], boss: ["Chefe", "Boss"] },
    rank: { common: ["Comum", "Common"], uncommon: ["Incomum", "Uncommon"], rare: ["Raro", "Rare"], epic: ["Épico", "Epic"], legendary: ["Lendário", "Legendary"] },
    cat: { guns: ["Armas de fogo", "Firearms"], melee: ["Armas brancas", "Melee"], ammo: ["Munição e acessórios", "Ammo and attachments"], parts: ["Peças de arma e de carro", "Gun and car parts"], wear: ["Roupas e mochilas", "Clothing and bags"], supplies: ["Comida, remédio e ferramentas", "Food, medicine and tools"], farm: ["Horta e cozinha", "Farm and kitchen"], blocks: ["Blocos e móveis", "Blocks and furniture"], other: ["Outros", "Other"] },
    cls: { pistol: ["Pistolas", "Pistols"], smg: ["Submetralhadoras", "Submachine guns"], rifle: ["Fuzis", "Rifles"], shotgun: ["Escopetas", "Shotguns"], sniper: ["Precisão", "Precision"], lmg: ["Metralhadoras", "Machine guns"], heavy: ["Pesadas", "Heavy"], melee: ["Armas brancas", "Melee"] },
    at: { craft: ["Mesa de trabalho", "Crafting table"], bench: ["Bancada de armas", "Gun bench"], furnace: ["Fornalha", "Furnace"], smoker: ["Defumador", "Smoker"], campfire: ["Fogueira", "Campfire"] },
    page: { guns: ["Armas", "Guns"], parts: ["Peças", "Parts"], extras: ["Acessórios", "Attachments"], ammo: ["Munição", "Ammo"] },
    slot: { sight: ["Mira", "Sight"], muzzle: ["Ponta do cano", "Muzzle"], grip: ["Apoio", "Grip"], stock: ["Coronha", "Stock"], mag: ["Pente", "Magazine"] },
    mode: { semi: ["Semi", "Semi"], burst: ["Rajada", "Burst"], auto: ["Automático", "Auto"], pump: ["Manual", "Pump"] },
    job: { kill: ["Matar", "Kill"], visit: ["Visitar", "Visit"], clear: ["Limpar", "Clear"], loot: ["Vasculhar", "Loot"], give: ["Entregar", "Deliver"], carry: ["Encomenda", "Courier"], nights: ["Sobreviver noites", "Survive nights"], waves: ["Lua", "Moon"], drop: ["Suprimentos", "Supply drop"], hold: ["Defender", "Defend"], hunt: ["Caçada", "Hunt"], cache: ["Caixa enterrada", "Buried cache"], find: ["Resgate", "Rescue"] },
    tier: [null, ["Nível 1", "Tier 1"], ["Nível 2", "Tier 2"], ["Nível 3", "Tier 3"]],
    tone: [["Sujo", "Dirty"], ["Podre", "Rotten"], ["Morto há meses", "Long dead"], ["Outra pintura", "Other look"], ["Ainda limpo", "Still clean"]],
    runs: [["Nunca corre", "Never runs"], ["Alguns correm", "Some run"], ["Investida", "Charges"], ["Corre no ataque", "Sprints to attack"]],
  };
  const X = (a, b) => l ? b : a, u = (g, k) => t(U[g][k]);
  const SITE = "https://www.curseforge.com/minecraft/mc-mods/dead-z-craft", DISCORD = "https://discord.gg/Am4XJ73Thz", MAIL = "deadzcraft.mod@gmail.com", PENDING = true; /* false quando o CurseForge aprovar: some o aviso */
  const D = {}, load = {}; const get = n => load[n] ||= fetch(`data/${n}.json?v=72b`).then(r => { if (!r.ok) throw Error(n); return r.json(); }).then(j => D[n] = j);
  let item = {}, mobs = [], gun = {}, makes = {}, uses = {}, seen = new Set(store.get("seen", []));
  const slug = s => s.replace(/_/g, "-"), tela = $("#tela"); let view3d;
  const link = (id) => item[id] ? `#item-${slug(id)}` : null;
  const sprite = (n, cols, rows, c) => `<span class="${c}" style="background-position:${n % cols / (cols - 1) * 100}% ${(n / cols | 0) / Math.max(1, rows - 1) * 100}%"></span>`;
  const pic = id => sprite(item[id].at, 24, Math.ceil(D.items.items.length / 24), "ic"), mine = id => { const k = D.items.mine?.[id] ?? D.items.mine?.["minecraft:" + id]; return typeof k === "string" ? pic(k) : k == null ? "" : sprite(k, 12, Math.ceil((Math.max(...Object.values(D.items.mine).filter(Number.isInteger)) + 1) / 12), "ic mc"); }, gunPic = id => sprite(D.guns.guns.indexOf(gun[id]), 8, Math.ceil(D.guns.guns.length / 8), "gp");
  const nameOf = id => item[id] ? item[id].name : D.items.names[id] || D.items.names["minecraft:" + id] || [id, id];
  const slot = (id, n) => { const h = link(id), a = t(nameOf(id)), b = n > 1 ? `<b>${n}</b>` : ""; return h ? `<a class="slot" href="${h}" title="${a}" aria-label="${a}">${pic(id)}${b}</a>` : `<span class="slot" role="img" title="${a}" aria-label="${a}">${mine(id) || a}${b}</span>`; };
  const fact = (o, keys) => keys.filter(k => o[k]).map(k => `<div><dt>${t(D.guide.fact[k])}</dt><dd>${t(o[k])}</dd></div>`).join("");
  const bar = (name, v, max, txt = num(v)) => `<div class="stat"><span>${name}</span><u><i style="width:${Math.min(100, v / max * 100)}%"></i></u><b>${txt}</b></div>`;
  const stop = () => { view3d?.stop(); view3d = null; };
  const show = (html, title) => { stop(); tela.innerHTML = html; document.title = title ? `${title} · Dead Z Craft Wiki` : "Dead Z Craft Wiki"; };
  const chips = (id, list, now) => list.map(([k, n, c]) => `<button type="button" class="chip ${c || ""}" data-${id}="${k}" aria-pressed="${k === now}">${n}</button>`).join("");
  const mobNo = m => String(m.n).padStart(3, "0");

  /* ---------- receitas ---------- */
  function recipe(r, big) {
    const need = {}; const add = (o, n) => { const k = o.map(x => t(nameOf(x))).join(X(" ou ", " or ")); need[k] = (need[k] || 0) + n; };
    let left;
    if (r.grid) { const w = Math.max(...r.grid.map(x => x.length)); left = `<div class="tab" style="--n:${w}">${r.grid.map(x => Array.from({ length: w }, (_, i) => x[i] ? (add(x[i], 1), slot(x[i][0])) : `<span class="slot"></span>`).join("")).join("")}</div>`; }
    else left = `<div class="row">${r.need.map(([o, n]) => (add(o, n), slot(o[0], n))).join("")}</div>`;
    return `<div class="rec">${big ? "" : `<h3>${t(nameOf(r.out))}</h3>`}${left}<span class="ar" aria-hidden="true">→</span>${slot(r.out, r.n)}<p>${Object.entries(need).map(([k, n]) => `${n}× ${k}`).join(", ")}<br>${u("at", r.at)}${r.page ? X(", página ", ", page: ") + u("page", r.page) : ""}</p></div>`;
  }

  /* ---------- páginas ---------- */
  const P = {
    async inicio() {
      const [m] = await Promise.all([get("mobs"), get("guide"), get("items"), get("guns"), get("missions")]), g = D.guide.guide[0].pages;
      const f = [[mobs.length, X("infectados", "infected")], [42, X("armas de fogo", "firearms")], [D.items.items.length, X("itens", "items")], [D.missions.missions.length, X("missões", "missions")], [5, X("luas", "moons")]];
      const door = (h, n, s, body, c = "") => `<a class="door ${c}" href="#${h}">${body}<div><h2>${u("tabs", n)}</h2><span>${s}</span></div></a>`, img = (p) => `<img src="img/${p}.webp" alt="" loading="lazy">`;
      show(`<div class="hero"><div class="wrap"><img src="img/logo.webp" alt="Dead Z Craft" width="420" height="279"><p>${X("Tudo sobre o mod de sobrevivência zumbi: cada infectado, cada arma e cada lua, com os números tirados do próprio jogo.", "Everything about the zombie survival mod: every infected, every gun and every moon, with numbers taken from the game itself.")}</p>
      <p class="dl"><a class="get big" href="${SITE}" target="_blank" rel="noopener"><img src="img/curseforge.svg" alt="" width="34" height="34"><span>${X("Baixar no CurseForge", "Download on CurseForge")}</span></a><a class="get big dc" href="${DISCORD}" target="_blank" rel="noopener"><img src="img/discord.svg" alt="" width="34" height="34"><span>${X("Entrar no Discord", "Join the Discord")}</span></a>${PENDING ? `<small>${X("O mod está em análise no CurseForge. A página abre assim que for aprovado.", "The mod is under review on CurseForge. The page opens as soon as it is approved.")}</small>` : ""}</p>
      <ul class="facts">${f.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul></div></div>
      <div class="wrap"><div class="doors top">
      ${door("infectados", "infectados", X("Vida, fraqueza e modelo 3D", "Health, weakness and 3D model"), img("mob/160") + img("mob/56") + img("mob/21"), "trio special")}
      ${door("comercio", "comercio", X("Quem são os sobreviventes e quanto cobram", "Meet the survivors and their prices"), img("capa/74") + img("capa/77") + img("capa/72"), "crew")}
      ${door("armas", "armas", X("Dano, alcance e barulho", "Damage, range and noise"), img("capa/awm") + img("capa/spas_12") + img("capa/ak74"), "arms armor")}
      </div><div class="doors">
      ${door("luas", "luas", X("O que vem em cada cor", "What each color brings"), img("moon/blood"))}
      ${door("itens", "itens", X("Para que serve e onde achar", "What it does and where to find it"), img("place/health"))}
      ${door("receitas", "receitas", X("Como fazer cada coisa", "How to make everything"), img("place/base"))}
      ${door("lugares", "lugares", X("O que tem e quem mora lá", "What is there and who lives in it"), img("place/metropolis"))}
      ${door("missoes", "missoes", X("Os 112 chamados do rádio", "All 112 radio calls"), img("place/radio"))}
      ${door("guia", "guia", X("Como sobreviver do primeiro dia em diante", "How to survive from day one"), img("place/start"))}
      ${door("atualizacoes", "atualizacoes", X("O mod crescendo, versão por versão", "The mod growing, version by version"), img("moon/black"))}
      </div>
      <section class="gap"><h2>${X("Primeira vez? Leia isto", "First time? Read this")}</h2><div class="cols">${g.slice(0, 3).map(p => `<div><h3>${t(p.name)}</h3><div style="margin-top:8px">${para(p.body)}</div></div>`).join("")}</div></section></div>`);
    },

    async infectados() {
      await Promise.all([get("mobs"), get("guide")]); const S = P.infectados.s ||= { type: "", q: "", by: "n", left: false }, e = D.guide.extra;
      const types = Object.keys(U.type).map(k => [k, `${u("type", k)} ${mobs.filter(m => m.type === k).length}`, k]);
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "infectados")}</h1><p>${X("Toque em um para ver em 3D, com vida, fraqueza e o que ele carrega.", "Tap one to see it in 3D, with health, weakness and what it carries.")} <span id="vi"></span></p></div>
      <div class="tools"><input id="q" type="search" value="${esc(S.q)}" placeholder="${X("Procurar infectado", "Search infected")}" aria-label="${X("Procurar infectado", "Search infected")}"><select id="by" aria-label="${X("Ordem", "Sort")}"><option value="n">${X("Por número", "By number")}</option><option value="hp">${X("Mais vida", "Most health")}</option><option value="hit">${X("Golpe mais forte", "Strongest hit")}</option><option value="speed">${X("Mais rápido", "Fastest")}</option></select><button type="button" class="chip" id="left" aria-pressed="${S.left}">${X("Só os que não vi", "Only unseen")}</button></div>
      <div class="tools">${chips("k", [["", X("Todos", "All")], ...types], S.type)}</div><div class="dex" id="dex"></div>
      <section class="gap"><h2>${X("Qualquer um deles pode ser", "Any of them can be")}</h2><p>${X("Além da roupa, o infectado comum nasce de um destes três jeitos.", "Besides the clothes, a common infected is born in one of these three ways.")}</p><div class="steps">${D.mobs.states.map(s => `<div><h3>${t(s.name)}</h3>${para(s.body)}<dl>${fact(s, ["weak", "kill"])}</dl></div>`).join("")}</div></section>
      <section class="cols"><div><h2>${t(e["infected.senses"])}</h2>${para(e["infected.senses.body"])}</div><div><h2>${t(e["infected.packs"])}</h2>${para(e["infected.packs.body"])}</div></section>
      <p class="gap" style="color:var(--soft)">${X("Os nomes dos moradores comuns foram dados pela wiki; no jogo todos se chamam Infectado.", "Common residents were named by the wiki; in game they are all called Infected.")}</p></div>`, u("tabs", "infectados"));
      $("#by").value = S.by;
      const draw = () => {
        const q = plain(S.q), r = mobs.filter(m => (!S.type || m.type === S.type) && (!S.left || !seen.has(m.k)) && (!q || plain(m.name.join(" ") + " " + mobNo(m)).includes(q))).sort((a, b) => S.by === "n" ? a.n - b.n : (S.by === "speed" ? top(b) - top(a) : b[S.by] - a[S.by]) || a.n - b.n);
        const split = S.by === "n" && !S.type, count = k => r.filter(m => m.type === k).length;
        $("#dex").innerHTML = r.map((m, i) => `${split && m.type !== r[i - 1]?.type ? `<h2 class="sep ${m.type}">${u("type", m.type)} <small>${count(m.type)}</small></h2>` : ""}<a class="mon ${m.type}" href="#infectado-${mobNo(m)}"><span class="no">${mobNo(m)}</span>${seen.has(m.k) ? `<span class="ok" title="${X("Já vi", "Seen")}">✓</span>` : ""}<img src="img/mob/${m.id}.webp" alt="" loading="lazy" width="300" height="400"><div><h3>${t(m.name)}</h3><small>${X("Vida", "Health")} ${m.hp}</small></div></a>`).join("") || `<p class="none">${X("Nenhum com esse filtro.", "None with this filter.")}</p>`;
        $("#vi").textContent = X(`Você já marcou ${seen.size} de ${mobs.length}.`, `You have marked ${seen.size} of ${mobs.length}.`);
      };
      const top = m => m.runs === 3 || m.runs === 2 || m.runs === 1 ? .34 : m.speed;
      $("#q").oninput = e => { S.q = e.target.value; draw(); }; $("#by").onchange = e => { S.by = e.target.value; draw(); };
      $("#left").onclick = e => { S.left = !S.left; e.target.setAttribute("aria-pressed", S.left); draw(); };
      $$("[data-k]").forEach(b => b.onclick = () => { S.type = b.dataset.k; $$("[data-k]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async infectado(no) {
      await Promise.all([get("mobs"), get("items"), get("guide")]); const m = mobs.find(x => x.n === +no); if (!m) return P.infectados();
      const s = D.mobs.species[m.sp], at = mobs.indexOf(m), before = mobs[(at + mobs.length - 1) % mobs.length], after = mobs[(at + 1) % mobs.length], B = D.mobs.bodies[m.body];
      const go = (o, a) => `<a href="#infectado-${mobNo(o)}" data-go="${a}">${a === "b" ? "← " : ""}${mobNo(o)}${a === "n" ? " →" : ""}</a>`;
      const fast = m.runs === 1 || m.runs === 3 || m.runs === 2 ? .34 : m.speed;
      show(`<div class="top ${m.type}"><div class="sheet"><div class="nav"><a href="#infectados">${X("Todos os infectados", "All infected")}</a><span>${go(before, "b")}${go(after, "n")}</span></div>
      <div><div class="stage"><img src="img/mob/${m.id}.webp" alt="${t(m.name)}"><canvas id="c3" tabindex="0" aria-label="${X("Modelo 3D. Arraste para girar", "3D model. Drag to rotate")}" hidden></canvas></div><div class="under" id="under"></div></div>
      <div class="info"><span class="no">${mobNo(m)}</span><h1>${t(m.name)}</h1><ul class="tags"><li>${u("type", m.type)}</li>${m.type !== "boss" && s.name && m.sp !== "walker" && s.name[0] !== m.name[0] ? `<li>${t(s.name)}</li>` : ""}${m.boss ? "" : `<li>${u("runs", m.runs)}</li>`}${m.strong ? `<li>${X("Fora das bases, só perto do dia 10", "Outside bases, only from about day 10")}</li>` : ""}</ul>
      ${bar(X("Vida", "Health"), m.hp, m.type === "boss" ? 800 : 200)}${m.helmet ? bar(X("Capacete", "Helmet"), m.helmet, m.boss ? 900 : 130) : ""}${m.vest ? bar(X("Colete", "Vest"), m.vest, m.boss ? 900 : 130) : ""}${bar(X("Golpe", "Attack"), m.hit, 15)}${bar(X("Velocidade", "Speed"), fast, .34, fast >= .34 ? X("Corre", "Runs") : fast >= .22 ? X("Normal", "Normal") : X("Lento", "Slow"))}${m.hold ? bar(X("Firmeza", "Steadiness"), m.hold * 100, 100, Math.round(m.hold * 100) + "%") : ""}
      <button type="button" class="chip" id="seen" aria-pressed="${seen.has(m.k)}">${X("Já vi esse", "I have seen this one")}</button></div></div></div>
      <div class="wrap"><dl class="weak">${fact(s, ["weak", "kill", "need", "care"])}</dl>
      <div class="cols"><section><h2>${X("Como ele é", "What it is like")}</h2>${para(s.body)}</section>
      <section style="margin:0"><h2>${X("Onde aparece", "Where it appears")}</h2><div class="links">${m.where.map(w => `<span class="tag" style="background:var(--panel)">${t(w)}</span>`).join("")}</div></section></div>
      ${m.wears.length ? `<section><h2>${X("Roupa que dá para tirar dele", "Clothes you can take")}</h2><p>${X("Três em cada dez corpos ainda têm roupa que presta, sempre bem gasta.", "Three in ten bodies still have usable clothes, always well worn.")}</p><div class="links">${m.wears.map(w => slot(w)).join("")}</div></section>` : ""}
      ${B ? `<section><h2>${X("No bolso", "In the pockets")}</h2><p>${m.boss ? X("O corpo do chefe sempre tem coisa. O que mais chama atenção:", "A boss body always has loot. The highlights:") : X("Um em cada cinco corpos tem algo no bolso. ", "One in five bodies has something in the pockets. ") + (m.body === "civilian" ? X("O que mais aparece:", "The most common finds:") : X("O que esse tipo traz mais que os outros:", "What this type carries more than others:"))}</p><div class="links">${B.map(([k]) => slot(k)).join("")}</div></section>` : ""}</div>`, t(m.name));
      $("#seen").onclick = e => { seen.has(m.k) ? seen.delete(m.k) : seen.add(m.k); store.set("seen", [...seen]); e.target.setAttribute("aria-pressed", seen.has(m.k)); };
      const mesh = await get("meshes").catch(() => null), c = $("#c3"); if (!mesh || !c) return;
      const V = new View3D(c); if (V.off) return; view3d = V;
      
      const o = { seed: m.k, brute: m.type === "brute" || m.boss === "colossus", run: m.runs === 3 ? 1 : 0, scream: m.sp === "screamer" ? .8 : 0, angry: m.type === "boss" ? .5 : m.runs === 3 ? .5 : .3 }; let tone = m.tones[0];
      const put = async () => { if (await V.show(mesh[m.art], `mesh/${m.id}.png`, m.tones.length + 1, o).catch(() => false)) { c.hidden = false; $(".stage>img")?.remove(); } };
      const ui = () => { $("#under").innerHTML = (m.tones.length > 1 ? m.tones.map(n => `<button type="button" data-t="${n}" aria-pressed="${n === tone}">${u("tone", n)}</button>`).join("") : "") + `<button type="button" id="walk" aria-pressed="${V.moving}">${V.moving ? X("Parar", "Pause") : X("Andar", "Walk")}</button>`; $$("[data-t]").forEach(b => b.onclick = () => { tone = +b.dataset.t; V.pick = m.tones.indexOf(tone); V.kick(); ui(); }); $("#walk").onclick = () => { V.moving = V.spin = !V.moving; V.kick(); ui(); }; };
      await put(); if (view3d === V && $("#under")) ui();
    },

    async luas() {
      await get("guide"); const g = D.guide, e = g.extra, mx = Math.max(...g.waves.map(w => w[2]));
      show(`<div class="wrap"><h1>${u("tabs", "luas")}</h1><div class="cols" style="margin-top:18px"><div>${para(e["moons.how.body"])}</div><div><h3 style="margin-bottom:8px">${t(e["moons.reward"])}</h3>${para(e["moons.reward.body"])}</div></div></div>
      ${g.moons.map(m => `<article class="moon" style="--c:${m.color}"><img src="img/moon/${m.id}.webp" alt="" loading="lazy"><div class="wrap"><h2>${t(m.name)}</h2><div class="cols"><div>${para(m.body)}</div><dl>${fact(m, ["weak", "kill", "need", "care"])}</dl></div></div></article>`).join("")}
      <div class="wrap"><section><h2>${X("Quantas hordas vêm em cada lua", "How many waves come each moon")}</h2><p>${X("A primeira lua traz 3. Cada uma que você sobrevive aumenta a conta, até o limite de 12. No modo difícil vem uma a mais depois da terceira.", "The first moon brings 3. Every one you survive raises the count, up to 12. On hard there is one more after the third.")}</p><div class="waves">${g.waves.map(w => `<div><b>${w[1] === w[2] ? w[1] : w[1] + "–" + w[2]}</b><i style="height:${w[2] / mx * 78}%"></i>${w[0]}${X("ª", "")}</div>`).join("")}</div></section>
      <section><h2>${X("O que eles conseguem quebrar", "What they can break")}</h2><div class="steps"><div><h3>${X("No começo", "Early on")}</h3><p>${X("Só porta de madeira e portão de cerca.", "Only wooden doors and fence gates.")}</p></div><div><h3>${X("Do dia 10 em diante, ou em noite de lua", "From day 10, or on a moon night")}</h3><p>${X("Madeira, vidro, terra, areia e barricadas. Da segunda lua em diante, sobem uns nos outros para passar o muro.", "Wood, glass, dirt, sand and barricades. From the second moon they also climb on each other to get over walls.")}</p></div><div><h3>${X("Da 4ª lua em diante", "From the 4th moon")}</h3><p>${X("Também pedra, pedregulho e tijolo. Na lua azul isso começa na segunda. Com a sua sanidade abaixo de 35, em qualquer noite.", "Also stone, cobblestone and brick. On a blue moon this starts at the second. With your sanity below 35, any night.")}</p></div></div><p class="gap" style="margin-top:18px">${X("Ferro, obsidiana, baús e o mercado da zona segura nunca quebram.", "Iron, obsidian, chests and the safe zone market never break.")}</p></section></div>`, u("tabs", "luas"));
    },

    async armas() {
      await Promise.all([get("guns"), get("items"), get("guide")]); const S = P.armas.s ||= { cls: "pistol", by: "body" }, A = D.guns.guns;
      const list = Object.keys(U.cls).map(k => [k, `${u("cls", k)} ${A.filter(g => g.cls === k).length}`]);
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "armas")}</h1><p>${X("Dano por tiro de perto, sem contar colete. Toque na arma para ver receita, acessórios e onde achar.", "Damage per shot up close, before armor. Tap a weapon for recipe, attachments and where to find it.")}</p></div>
      <div class="tools">${chips("c", list, S.cls)}<select id="by" aria-label="${X("Ordem", "Sort")}"></select></div><div id="lista"></div>
      <section class="gap"><h2>${X("Acessórios", "Attachments")}</h2><div class="cols">${Object.keys(U.slot).map(s => `<div><h3 style="margin-bottom:8px">${u("slot", s)}</h3><div class="links">${D.guns.atts.filter(a => a.slot === s).map(a => slot(a.id)).join("")}</div></div>`).join("")}</div></section></div>`, u("tabs", "armas"));
      const sorts = { body: ["Mais dano", "Most damage"], rate: ["Mais rápida", "Fastest"], far: ["Mais alcance", "Longest range"], quiet: ["Mais silenciosa", "Quietest"], mag: ["Pente maior", "Biggest magazine"] };
      const dmg = (g, k) => (g[k] || 0) * (g.pellets || 1), val = { body: g => dmg(g, "body"), rate: g => g.rpm || g.rate || 0, far: g => g.far || g.reach || 0, quiet: g => -(g.noise || 0), mag: g => g.mag || 0 };
      const draw = () => {
        const ml = S.cls === "melee", keys = ml ? ["body", "rate", "far"] : Object.keys(sorts); if (!keys.includes(S.by)) S.by = "body";
        $("#by").innerHTML = keys.map(k => `<option value="${k}"${k === S.by ? " selected" : ""}>${t(sorts[k])}</option>`).join("");
        const r = A.filter(g => g.cls === S.cls).sort((a, b) => val[S.by](b) - val[S.by](a)), M = (f) => Math.max(1, ...r.map(f));
        const m = (n, v, mx, x) => `<div class="m"><small>${n}</small><b>${x}</b><u><i style="width:${v / mx * 100}%"></i></u></div>`;
        $("#lista").innerHTML = r.map(g => { const boom = g.kind === "projectile" ? X("Explosão", "Blast") : g.kind === "flame" ? X("Fogo", "Fire") : null, d = k => boom || (g.pellets > 1 ? g.pellets + "×" : "") + g[k];
          return `<a class="gun" href="#item-${slug(g.id)}"><div class="p">${gunPic(g.id)}</div><div class="t"><h3 class="r-${g.rank}">${t(nameOf(g.id))}</h3><small>${ml ? (g.blunt ? X("Pancada: empurra e atordoa", "Blunt: pushes and stuns") : X("Lâmina: corta membro", "Blade: cuts limbs")) : `${esc(g.cal || X("Gasolina", "Gasoline"))}${g.kind === "bullet" ? ", " + g.modes.map(x => u("mode", x)).join(" / ") : ""}`}</small></div>
          ${m(X("Corpo", "Body"), boom ? 1 : dmg(g, "body"), boom ? 1 : M(x => dmg(x, "body")), d("body"))}${m(X("Cabeça", "Head"), boom ? 1 : dmg(g, "head"), boom ? 1 : M(x => dmg(x, "head")), d("head"))}${ml ? m(X("Golpes/s", "Hits/s"), g.rate, M(x => x.rate), g.rate) + m(X("Alcance", "Reach"), g.reach, M(x => x.reach), g.reach) : m(X("Tiros/min", "Rounds/min"), g.rpm, M(x => x.rpm), g.rpm) + m(X("Barulho", "Noise"), g.noise, 140, g.noise + "m")}</a>`; }).join("");
      };
      $("#by").onchange = e => { S.by = e.target.value; draw(); }; $$("[data-c]").forEach(b => b.onclick = () => { S.cls = b.dataset.c; $$("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async itens() {
      await get("items"); const S = P.itens.s ||= { cat: "supplies", q: "", rank: "" }, I = D.items.items;
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "itens")}</h1><p>${X("Os números são os da descrição do jogo.", "Numbers match the in-game description.")} <span id="qt"></span></p></div>
      <div class="tools"><input id="q" type="search" value="${esc(S.q)}" placeholder="${X("Procurar item", "Search items")}" aria-label="${X("Procurar item", "Search items")}"><select id="rk" aria-label="${X("Raridade", "Rarity")}"><option value="">${X("Toda raridade", "Any rarity")}</option>${Object.keys(U.rank).map(k => `<option value="${k}"${k === S.rank ? " selected" : ""}>${u("rank", k)}</option>`).join("")}</select></div>
      <div class="tools">${chips("c", [["", X("Tudo", "All")], ...Object.keys(U.cat).filter(k => I.some(i => i.cat === k)).map(k => [k, u("cat", k)])], S.cat)}</div><div class="grid" id="lista"></div></div>`, u("tabs", "itens"));
      const draw = () => { const q = plain(S.q), r = I.filter(i => (q || !S.cat || i.cat === S.cat) && (!S.rank || i.rank === S.rank) && (!q || plain(i.name.join(" ")).includes(q))); $("#qt").textContent = X(`${r.length} na lista.`, `${r.length} listed.`); $("#lista").innerHTML = r.map(i => `<a class="it" href="#item-${slug(i.id)}"><i>${pic(i.id)}</i><span class="r-${i.rank}">${t(i.name)}</span></a>`).join("") || `<p class="none">${X("Nada com esse nome.", "Nothing with that name.")}</p>`; };
      $("#q").oninput = e => { S.q = e.target.value; draw(); }; $("#rk").onchange = e => { S.rank = e.target.value; draw(); };
      $$("[data-c]").forEach(b => b.onclick = () => { S.cat = b.dataset.c; $$("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async item(id) {
      await Promise.all([get("items"), get("recipes"), get("guns"), get("trade"), get("mobs")]); id = id.replace(/-/g, "_"); const i = item[id]; if (!i) return P.itens();
      const g = gun[id], mk = makes[id] || [], us = [...new Set((uses[id] || []).map(r => r.out))], who = mobs.filter(m => m.wears.includes(id)), a = D.guns.atts.find(x => x.id === id), L = D.items.loc;
      const gs = g && g.cls !== "melee" && g.kind === "bullet" ? [[X("Cabeça, corpo, membros", "Head, body, limbs"), [g.head, g.body, g.limb].map(x => (g.pellets > 1 ? g.pellets + "×" : "") + x).join(" / ")], [X("Cadência", "Fire rate"), g.rpm + X(" tiros por minuto", " rounds per minute")], [X("Pente", "Magazine"), g.mag], [X("Dano cheio até", "Full damage up to"), Math.round(g.far / 2) + X(" blocos; 10% menos em ", " blocks; 10% less at ") + g.far], [X("Velocidade da bala", "Bullet speed"), g.speed + X(" blocos por segundo", " blocks per second")], [X("Queda da bala", "Bullet drop"), g.drop[0] + X(" bloco a 50, ", " blocks at 50, ") + g.drop[1] + X(" a 100", " at 100")], [X("Atravessa", "Pierces"), g.pierce + X(g.pierce > 1 ? " corpos" : " corpo", g.pierce > 1 ? " bodies" : " body")], [X("Barulho", "Noise"), X("Ouvido a ", "Heard at ") + g.noise + X(" blocos; com silenciador, 9", " blocks; with a suppressor, 9")]] : [];
      show(`<div class="wrap"><p><a href="#itens">${X("Todos os itens", "All items")}</a></p><div class="itop"><div class="pic">${g ? gunPic(id) : pic(id)}</div><div><h1 class="r-${i.rank}">${t(i.name)}</h1><ul class="tags" style="margin-top:12px"><li>${u("rank", i.rank)}</li><li>${u("cat", i.cat)}</li><li>${X("Ocupa ", "Takes ")}${i.size[0]}×${i.size[1]}</li>${i.stack ? `<li>${X("Pilha de ", "Stacks to ")}${i.stack}</li>` : ""}${i.uses ? `<li>${X("Durabilidade ", "Durability ")}${i.uses}</li>` : ""}</ul><section class="use"><h2>${X("Para que serve", "What it is for")}</h2><p>${t(i.use)}</p></section>${i.note ? `<p class="how"><b>${X("Como usar", "How to use")}:</b> ${t(i.note)}</p>` : ""}
      ${i.rows || gs.length ? `<table><tbody>${(gs.length ? gs.map(([a, b]) => [a, esc(b)]) : i.rows.map(r => [t(r[1]), t(r[2])])).map(([a, b]) => `<tr><th scope="row">${a}</th><td class="n">${b}</td></tr>`).join("")}</tbody></table>` : ""}</div></div>
      ${g?.ammo ? `<section><h2>${X("Munição e acessórios que servem", "Ammo and attachments that fit")}</h2><div class="links">${slot(g.ammo)}${g.fits.map(x => slot(x)).join("")}</div></section>` : ""}
      ${a ? `<section><h2>${X("Entra nestas armas", "Fits these guns")}</h2><div class="links">${a.guns.map(x => slot(x)).join("")}</div></section>` : ""}
      ${D.guns.guns.some(x => x.ammo === id) ? `<section><h2>${X("Usada por", "Used by")}</h2><div class="links">${D.guns.guns.filter(x => x.ammo === id).map(x => slot(x.id)).join("")}</div></section>` : ""}
      ${mk.length ? `<section><h2>${X("Como fazer", "How to make it")}</h2><div class="recs">${mk.map(r => recipe(r, 1)).join("")}</div></section>` : ""}
      ${i.find ? `<section><h2>${X("Onde achar", "Where to find it")}</h2><div style="max-width:760px">${i.find.map(([k, v]) => `<div class="find-row"><span>${t(L[k])}</span>${v < 0 ? "<u></u>" : `<u><i style="width:${Math.max(2, v)}%"></i></u>`}<b>${v < 0 ? X("às vezes", "sometimes") : num(v) + "%"}</b></div>`).join("")}</div><p style="color:var(--soft);margin-top:10px">${X("Chance de ter pelo menos um, cada vez que você abre o lugar.", "Chance of at least one each time you open the place.")}</p></section>` : ""}
      ${i.sold ? `<section><h2>${X("No comércio", "At the traders")}</h2><table style="max-width:760px"><thead><tr><th>${X("Vendedor", "Trader")}</th><th class="n">${X("Preço em sucata", "Price in scrap")}</th></tr></thead><tbody>${i.sold.map(([k, p, n, s]) => `<tr><td><a href="#comercio-${k}">${t(D.trade.find(x => x.id === k).name)}</a>${s ? "" : X(" (só compra de você)", " (only buys from you)")}</td><td class="n">${p}${n > 1 ? X(` por ${n}`, ` for ${n}`) : ""}</td></tr>`).join("")}</tbody></table></section>` : ""}
      ${who.length ? `<section><h2>${X("Quem veste", "Who wears it")}</h2><div class="links">${who.map(m => `<a class="chip ${m.type}" style="display:inline-flex;align-items:center;text-decoration:none" href="#infectado-${mobNo(m)}">${t(m.name)}</a>`).join("")}</div></section>` : ""}
      ${us.length ? `<section><h2>${X("Serve para fazer", "Used to make")}</h2><div class="links">${us.map(x => slot(x)).join("")}</div></section>` : ""}</div>`, t(i.name));
    },

    async receitas() {
      await Promise.all([get("items"), get("recipes")]); const S = P.receitas.s ||= { at: "bench-guns", q: "" }, R = D.recipes, key = r => r.page ? `${r.at}-${r.page}` : r.at;
      const list = [...["guns", "parts", "extras", "ammo"].map(p => ["bench-" + p, `${X("Bancada", "Gun bench")}: ${u("page", p)}`]), ["craft", u("at", "craft")], ["fire", X("No fogo", "On fire")]];
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "receitas")}</h1><p>${X("Toque num ingrediente para ver como fazer ou onde achar.", "Tap an ingredient to see how to make it or where to find it.")}</p></div><div class="tools"><input id="q" type="search" value="${esc(S.q)}" placeholder="${X("Procurar receita", "Search recipes")}" aria-label="${X("Procurar receita", "Search recipes")}">${chips("c", list, S.at)}</div><div class="recs two" id="lista"></div></div>`, u("tabs", "receitas"));
      const draw = () => { const q = plain(S.q), r = R.filter(r => q ? plain(nameOf(r.out).join(" ")).includes(q) : S.at === "fire" ? ["furnace", "smoker", "campfire"].includes(r.at) : key(r) === S.at); $("#lista").innerHTML = r.map(x => recipe(x)).join("") || `<p class="none">${X("Nenhuma receita com esse nome.", "No recipe with that name.")}</p>`; };
      $("#q").oninput = e => { S.q = e.target.value; draw(); }; $$("[data-c]").forEach(b => b.onclick = () => { S.at = b.dataset.c; S.q = $("#q").value = ""; $$("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async lugares() {
      await get("guide"); 
      show(`<div class="wrap"><h1>${u("tabs", "lugares")}</h1>${D.guide.places.map(p => `<article class="place" id="p-${p.id}"><img src="img/place/${p.id}.webp" alt="${t(p.name)}" loading="lazy"><div><h2>${t(p.name)}</h2>${para(p.body)}<dl>${fact(p, ["loot", "need", "care"])}</dl></div></article>`).join("")}</div>`, u("tabs", "lugares"));
    },

    async missoes() {
      await Promise.all([get("missions"), get("items")]); const S = P.missoes.s ||= { tier: 1, kind: "" }, J = D.missions.missions;
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "missoes")}</h1><p>${X("Pegue pelo rádio, tecla J. Até três ao mesmo tempo.", "Take them on the radio, key J. Up to three at once.")}</p></div><div class="tools">${chips("c", [1, 2, 3].map(n => [String(n), `${u("tier", n)}: ${J.filter(j => j.tier === n).length}`]), String(S.tier))}<select id="kd" aria-label="${X("Tipo", "Kind")}"><option value="">${X("Todo tipo", "Any kind")}</option>${Object.keys(U.job).map(k => `<option value="${k}"${k === S.kind ? " selected" : ""}>${u("job", k)}</option>`).join("")}</select></div><div class="jobs" id="lista"></div></div>`, u("tabs", "missoes"));
      const draw = () => $("#lista").innerHTML = J.filter(j => j.tier === S.tier && (!S.kind || j.kind === S.kind)).map(j => `<article class="job"><small>${u("job", j.kind)}, ${t(D.missions.voices[j.who])}</small><h3>${t(j.name)}</h3><p class="g">${t(j.goal)}</p><p>${t(j.text)}</p><div class="pay">${slot("scrap", j.scrap)}${j.give.map(([k, n]) => slot(k, n)).join("")}</div></article>`).join("") || `<p class="none">${X("Nenhuma desse tipo neste nível.", "None of that kind in this tier.")}</p>`;
      $("#kd").onchange = e => { S.kind = e.target.value; draw(); }; $$("[data-c]").forEach(b => b.onclick = () => { S.tier = +b.dataset.c; $$("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async comercio(k) {
      await Promise.all([get("trade"), get("items"), get("guide")]); const S = P.comercio.s ||= { k: "food" }; if (k && D.trade.some(x => x.id === k)) S.k = k;
      const h = D.guide.guide.find(x => x.id === "haven").pages;
      show(`<div class="wrap"><div class="head"><h1>${u("tabs", "comercio")}</h1><p>${X("Preço médio em sucata; muda um pouco a cada visita. Ao vender, você recebe um quarto disso.", "Average price in scrap; it shifts a little each visit. When you sell, you get a quarter of it.")}</p></div><div class="tools">${chips("c", D.trade.map(x => [x.id, t(x.name)]), S.k)}</div><div class="shop" id="lista"></div>
      <section class="gap"><div class="cols">${h.map(p => `<div><h3 style="margin-bottom:8px">${t(p.name)}</h3>${para(p.body)}</div>`).join("")}</div></section></div>`, u("tabs", "comercio"));
      const w = [X("Só compra de você", "Only buys from you"), X("Às vezes", "Sometimes"), X("Sempre tem", "Always in stock")];
      const draw = () => $("#lista").innerHTML = [...D.trade.find(x => x.id === S.k).items].sort((a, b) => b[3] - a[3] || a[1] - b[1]).map(([id, p, n, s]) => `<a href="#item-${slug(id)}"><span class="slot">${pic(id)}</span><span>${t(nameOf(id))}<small>${w[s]}</small></span><b>${p}${n > 1 ? `<small>${X("por", "for")} ${n}</small>` : ""}</b></a>`).join("");
      $$("[data-c]").forEach(b => b.onclick = () => { S.k = b.dataset.c; $$("[data-c]").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); }); draw();
    },

    async guia(k) {
      await get("guide"); const G = D.guide.guide, c = G.find(x => x.id === k) || G[0], im = { start: "start", health: "health", weapons: "weapons", base: "base", car: "car", radio: "radio", haven: "market", raiders: "camp", tips: "street" };
      show(`<div class="wrap"><div class="book"><aside>${G.map(x => `<a href="#guia-${x.id}"${x === c ? ' aria-current="page"' : ""}>${t(x.name)}</a>`).join("")}</aside><div><img class="cover" src="img/place/${im[c.id]}.webp" alt=""><h1 style="margin-bottom:24px">${t(c.name)}</h1>${c.pages.map(p => `<article><h2>${t(p.name)}</h2>${para(p.body)}<dl>${fact(p, ["cause", "sign", "cure", "life", "hit", "weak", "kill", "where", "need", "care", "loot"])}</dl></article>`).join("")}</div></div></div>`, t(c.name));
    },

    /* linha do tempo: o que está no meio da tela manda no painel, na cor e na lua do fundo */
    async atualizacoes(k) {
      await get("log"); const F = D.log.log, E = F.flatMap((f, i) => f.v.map(e => ({ ...e, f: i }))), old = e => e.v.includes("."), nm = e => old(e) ? e.v : `beta ${e.v}`;
      const day = d => l ? new Date(d.split("/").reverse().join("-") + "T12:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : d; let n = 0;
      show(`<div class="tl"><div class="tl-back" aria-hidden="true"><div class="tl-sky">${[...new Set(F.map(f => f.moon))].map(m => `<img src="img/moon/${m}.webp" alt="" data-m="${m}">`).join("")}</div></div>
      <div class="wrap tl-top"><h1>${u("tabs", "atualizacoes")}</h1><p>${X(`Do primeiro corte de katana até hoje: ${E.length} versões, uma por uma. Role a tela e veja o mod crescer.`, `From the first katana cut to today: ${E.length} versions, one by one. Scroll and watch the mod grow.`)}</p></div>
      <div class="wrap tl-cols"><aside class="tl-now"><p class="tl-v" aria-hidden="true"><small></small><b></b></p><p class="tl-d"></p><p class="tl-p"></p>
        <ul class="tl-n"><li><b data-n="0"></b>${X("itens e blocos", "items and blocks")}</li><li><b data-n="1"></b>${X("missões", "missions")}</li></ul>
        <nav class="tl-go" aria-label="${X("Fases do mod", "Phases of the mod")}">${F.map((f, i) => `<button type="button" data-f="${i}">${t(f.name)}</button>`).join("")}</nav></aside>
      <div class="tl-list"><i class="tl-line"><i></i></i>${F.map((f, i) => `<section data-moon="${f.moon}"><header class="tl-f" id="fase-${i}"><h2>${t(f.name)}</h2><p>${t(f.text)}</p></header>${f.v.map(e => `<article class="tl-e${e.img ? " pic" : ""}" id="v-${e.v}" data-e="${n++}"><div><p class="tl-w"><b>${nm(e)}</b> <time>${day(e.d)}</time></p><h3>${t(e.t)}</h3><ul>${e.l.map(x => `<li>${t(x)}</li>`).join("")}</ul></div>${e.img ? `<figure><img src="img/${e.img[0]}.webp" width="${e.img[1]}" height="${e.img[2]}" alt="${t(e.t)}" loading="lazy">${e.now ? `<figcaption>${X("Foto de hoje", "Photo from today")}</figcaption>` : ""}</figure>` : ""}</article>`).join("")}</section>`).join("")}</div></div></div>`, u("tabs", "atualizacoes"));
      const root = $(".tl"), arts = $$(".tl-e", root), line = $(".tl-line i", root), list = $(".tl-list", root), sky = $$(".tl-sky img", root), go = $$(".tl-go button", root), cnt = $$("[data-n]", root), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
      let cur = -1, phase = -1, wait = 0, shown = [0, 0], goal = [0, 0], tick = 0;
      const roll = () => { tick = 0; let more = false; goal.forEach((g, i) => { const d = g - shown[i]; shown[i] = calm || Math.abs(d) < 1 ? g : shown[i] + d * .18; if (shown[i] !== g) more = true; cnt[i].textContent = num(Math.round(shown[i])); }); if (more) tick = requestAnimationFrame(roll); };
      const pick = i => {
        if (i === cur) return; cur = i; const e = E[i]; $(".tl-v small", root).textContent = old(e) ? X("versão", "version") : "beta"; $(".tl-v b", root).textContent = e.v; $(".tl-d", root).textContent = day(e.d); $(".tl-p", root).textContent = F[e.f].name[l];
        arts.forEach((a, n) => { a.classList.toggle("on", n <= i); a.classList.toggle("here", n === i); }); goal = e.n; if (!tick) tick = requestAnimationFrame(roll);
        if (e.f !== phase) { phase = e.f; root.dataset.moon = F[phase].moon; sky.forEach(m => m.classList.toggle("on", m.dataset.m === F[phase].moon)); go.forEach((b, n) => b.toggleAttribute("aria-current", n === phase)); }
      };
      const step = () => {
        wait = 0; if (!root.isConnected) { removeEventListener("scroll", ask); removeEventListener("resize", size); return; }
        const y = innerHeight * .5; let a = 0, b = arts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; arts[m].getBoundingClientRect().top <= y ? a = m : b = m - 1; }
        pick(scrollY + innerHeight >= document.documentElement.scrollHeight - 4 ? arts.length - 1 : a); const q = list.getBoundingClientRect(); line.style.height = Math.max(0, Math.min(q.height, y - q.top)) + "px";
      };
      const ask = () => { wait ||= requestAnimationFrame(step); }, size = () => { root.style.setProperty("--h", $("body>header").offsetHeight + "px"); ask(); };
      addEventListener("scroll", ask, { passive: true }); addEventListener("resize", size); size(); step();
      const jump = (el, far) => el && scrollTo({ top: scrollY + el.getBoundingClientRect().top - $("body>header").offsetHeight - (innerWidth < 861 ? 96 : 40), behavior: far || calm ? "auto" : "smooth" });
      go.forEach(b => b.onclick = () => jump($(`#fase-${b.dataset.f}`))); if (k) requestAnimationFrame(() => requestAnimationFrame(() => jump(document.getElementById("v-" + k), true)));
    },
  };

  /* ---------- rota, idioma e busca ---------- */
  const ready = Promise.all([get("mobs"), get("items"), get("guns"), get("recipes")]).then(() => {
    mobs = D.mobs.mobs; D.items.items.forEach((i, n) => { i.at = n; item[i.id] = i; }); for (const g of D.guns.guns) gun[g.id] = g;
    for (const r of D.recipes) { (makes[r.out] ||= []).push(r); for (const k of new Set(r.grid ? r.grid.flat().filter(Boolean).flat() : r.need.flatMap(x => x[0]))) (uses[k] ||= []).push(r); }
  });
  let first = true, turn = 0;
  async function route() {
    const my = ++turn, [, page, arg] = /^#?([a-z]*)(?:-(.+))?$/.exec(decodeURIComponent(location.hash)) || [], name = P[page] ? page : "inicio", tab = { infectado: "infectados", item: "itens" }[name] || name;
    $("#abas").innerHTML = Object.keys(U.tabs).map(k => `<a href="#${k}"${k === tab ? ' aria-current="page"' : ""}>${u("tabs", k)}</a>`).join("");
    const cur = $("#abas [aria-current]"); if (cur) $("#abas").scrollLeft = cur.offsetLeft - 60;
    try { await ready; if (my !== turn) return; await P[name](arg); } catch (e) { console.error(e); show(`<p class="wait">${X("Não deu para carregar esta página. Verifique a internet e tente de novo.", "This page could not load. Check your connection and try again.")}</p>`); }
    if (!first) { scrollTo(0, 0); tela.focus({ preventScroll: true }); } first = false;
  }
  function language() {
    document.documentElement.lang = l ? "en" : "pt-BR"; $("#lang-en").setAttribute("aria-pressed", l === 1); $("#lang-pt").setAttribute("aria-pressed", l === 0);
    const b = $("#busca"); b.placeholder = X("Procurar na wiki", "Search the wiki"); b.setAttribute("aria-label", b.placeholder); $("#baixar span").textContent = X("Baixar o mod", "Download"); $("#dc").href = DISCORD; $("#dc").setAttribute("aria-label", X("Entrar no Discord do mod", "Join the mod's Discord")); $("#baixar").setAttribute("aria-label", X("Baixar o mod no CurseForge", "Download the mod on CurseForge")); $(".skip").textContent = X("Pular para o conteúdo", "Skip to content");
    $("#pe").innerHTML = `<div class="wrap"><section class="falar" id="contato"><h2>${X("Fale com a gente", "Get in touch")}</h2><p>${X("Dúvida, bug ou ideia? O jeito mais rápido é o Discord.", "Question, bug or idea? Discord is the fastest way.")}</p><div><a class="get dc" href="${DISCORD}" target="_blank" rel="noopener"><img src="img/discord.svg" alt="" width="26" height="26"><span>Discord</span></a><a class="get" href="${SITE}" target="_blank" rel="noopener"><img src="img/curseforge.svg" alt="" width="26" height="26"><span>CurseForge</span></a><a class="get ml" href="mailto:${MAIL}"><img src="img/mail.svg" alt="" width="26" height="26"><span>${MAIL}</span></a></div></section><p>${X("Dead Z Craft foi criado por Luscas1313 e Guizo. Esta wiki segue a versão 3.0.0-beta71, para Minecraft 26.2 com Fabric. Os números vêm do código do mod com as opções de fábrica; a dificuldade e o menu do mod mudam alguns deles.", "Dead Z Craft was created by Luscas1313 and Guizo. This wiki follows version 3.0.0-beta71, for Minecraft 26.2 with Fabric. Numbers come from the mod's code with default settings; difficulty and the mod menu change some of them.")}</p><p>${X("Os retratos dos infectados e de alguns lugares são feitos com os modelos do próprio mod. No jogo a luz é diferente. Os ícones de itens do Minecraft são da Mojang.", "Portraits of the infected and some places are rendered from the mod's own models. Lighting in game is different. Minecraft item icons belong to Mojang.")}</p><p>NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p></div>`;
  }
  for (const [id, v] of [["#lang-en", 1], ["#lang-pt", 0]]) $(id).onclick = () => { l = v; store.set("lang", l); language(); first = true; route(); };
  const box = $("#achados"), inp = $("#busca");
  inp.oninput = async () => {
    await Promise.all([ready, get("guide"), get("missions")]); const q = plain(inp.value.trim()); if (q.length < 2) { box.hidden = true; return; }
    const hit = (n, a) => { const s = plain(n.join("|")); return s.split("|").some(x => x.startsWith(q)) ? 0 : s.includes(q) ? 1 : 9; }, r = [];
    for (const m of mobs) r.push([hit(m.name), m.name, U.tabs.infectados, `infectado-${mobNo(m)}`, `<img src="img/mob/${m.id}.webp" alt="">`]);
    for (const i of D.items.items) r.push([hit(i.name) + .1, i.name, U.cat[i.cat], `item-${slug(i.id)}`, pic(i.id)]);
    for (const m of D.guide.moons) r.push([hit(m.name) - .1, m.name, U.tabs.luas, "luas", ""]); for (const p of D.guide.places) r.push([hit(p.name) - .1, p.name, U.tabs.lugares, "lugares", ""]);
    for (const c of D.guide.guide) for (const p of c.pages) r.push([hit(p.name) + .2, p.name, [`Guia, ${c.name[0]}`, `Guide, ${c.name[1]}`], `guia-${c.id}`, ""]);
    for (const j of D.missions.missions) r.push([hit(j.name) + .3, j.name, U.tabs.missoes, "missoes", ""]);
    const o = r.filter(x => x[0] < 5).sort((a, b) => a[0] - b[0]).slice(0, 12);
    box.innerHTML = o.map(x => `<a href="#${x[3]}"><i>${x[4]}</i><span>${t(x[1])}<small>${t(x[2])}</small></span></a>`).join("") || `<p>${X("Nada encontrado.", "Nothing found.")}</p>`; box.hidden = false;
  };
  inp.onkeydown = e => { if (e.key === "Enter") { const a = $("a", box); if (a && !box.hidden) a.click(); } if (e.key === "Escape") box.hidden = true; };
  box.onclick = () => { box.hidden = true; inp.value = ""; }; document.addEventListener("pointerdown", e => { if (!e.target.closest(".find")) box.hidden = true; });
  document.addEventListener("keydown", e => { if (/INPUT|SELECT|CANVAS/.test(e.target.tagName)) return; const k = { ArrowLeft: "b", ArrowRight: "n" }[e.key], a = k && $(`[data-go="${k}"]`); if (a) a.click(); });
  addEventListener("hashchange", route); language(); route();
}

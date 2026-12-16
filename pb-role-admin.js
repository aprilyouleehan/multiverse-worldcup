/* 관리자 페이지 · 캐릭터 밸런스 관리
   - 배우 명단: Firestore roleConfig/lineup = { actors:[{ name, chars:[{ work, name, trait, desc }] }] }
   - 사진: Firestore rolePhotos/{id} = { key:"배우|캐릭터" 또는 "actor|배우", url }
   명단은 [명단 저장]을 눌러야 게임에 반영되고, 사진은 올리는 즉시 저장된다. */
(function () {
  let A = null, lineup = [], photos = {}, ready = false, dirty = false, open = {}, filter = "";
  const $ = (id) => document.getElementById(id);
  const api = () => (A = A || window.pbAdminApi);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pid = (k) => k.replace(/[\/]/g, "_");
  const say = (s) => { const el = $("roleMsg"); if (el) el.textContent = s; };
  const inRoster = (name) => (api().P || []).some((p) => (p.fullName || p.name) === name || p.name === name);
  const rosterPhoto = (name) => { const p = (api().P || []).find((p) => (p.fullName || p.name) === name || p.name === name); return p ? api().candidatePhoto?.(p.id) : null; };

  function defaults() {
    if (Array.isArray(window.PB_ROLE_DEFAULT) && window.PB_ROLE_DEFAULT.length) return JSON.parse(JSON.stringify(window.PB_ROLE_DEFAULT));
    const R = window.PB_ROLES || {}, PK = window.PB_ROLE_PICK || {}, D = window.PB_ROLE_DESC || {};
    return (window.PB_ROLE_ACTORS || []).map((name) => ({ name, chars: (PK[name] || []).map((c) => known(name, c, R, D)) }));
  }
  function known(name, c, R = window.PB_ROLES || {}, D = window.PB_ROLE_DESC || {}) {
    const r = (R[name] || []).find((x) => x[1] === c) || ["", c, ""];
    const d = D[name + "|" + c] || ["", r[2]];
    return { work: r[0], name: c, trait: d[0], desc: d[1] };
  }

  async function load() {
    const { db, doc, getDoc, getDocs, collection, guard } = api();
    if (!guard()) { say("관리자 로그인이 필요해요."); return; }
    say("불러오는 중…");
    try {
      const l = await getDoc(doc(db, "roleConfig", "lineup"));
      /* 캐스팅북 이전(30명 시절)에 저장된 명단은 무시하고 캐스팅북 기본 명단을 쓴다 */
      const v = l.exists() ? l.data() : null, a = v && v.base === "cb1" ? v.actors : null;
      lineup = Array.isArray(a) && a.length ? JSON.parse(JSON.stringify(a)) : defaults();
      const qs = await getDocs(collection(db, "rolePhotos"));
      photos = {};
      qs.forEach((d) => { const v = d.data(); if (v?.key && v.url) photos[v.key] = v.url; });
      ready = true; dirty = false;
      /* 후보 사진 256장은 무거워서 화면을 먼저 띄운 뒤 뒤에서 불러온다 (배우 동그라미 사진용) */
      if (api().loadGallery) Promise.resolve(api().loadGallery()).then(() => ready && render()).catch(() => {});
      render();
      say(Array.isArray(a) && a.length ? "저장된 명단을 불러왔어요." : "아직 저장된 명단이 없어 기본 명단(캐스팅북 50명)을 보여드려요. 고친 뒤 [명단 저장]을 누르면 게임에 반영돼요.");
    } catch (e) { say("불러오기 실패: " + (e.code || e.message) + " · Firestore 규칙에 roleConfig, rolePhotos 허용이 필요해요."); }
  }

  function counts() {
    let c = 0, p = 0;
    for (const a of lineup) for (const ch of a.chars) { c++; if (photos[a.name + "|" + ch.name] || ch.photo) p++; }
    return { c, p };
  }

  function render() {
    const box = $("roleAdmin");
    if (!box) return;
    if (!ready) { box.innerHTML = `<p class="muted">사진 관리 탭과 같은 관리자 계정으로 로그인하면 열려요.</p>`; return; }
    const { c, p } = counts();
    const q = filter.trim().toLowerCase();
    const list = lineup.map((a, ai) => ({ a, ai })).filter(({ a }) => !q || [a.name, ...a.chars.flatMap((x) => [x.work, x.name])].some((v) => String(v || "").toLowerCase().includes(q)));
    box.innerHTML = `
      <div class="ra-top">
        <b>배우 ${lineup.length}명 · 캐릭터 ${c}개 · 사진 ${p}/${c}</b>
        <span class="${dirty ? "ra-dirty" : "muted"}">${dirty ? "저장 안 한 변경이 있어요" : "명단 저장됨"}</span>
      </div>
      <div class="actions ra-actions"><button class="primary" data-ra="save" ${dirty ? "" : "disabled"}>명단 저장</button><button data-ra="addActor">+ 배우 추가</button><button class="quiet" data-ra="reset">캐스팅북 기본 명단으로 되돌리기</button></div>
      <p class="muted">캐릭터는 배우당 2개 이상이어야 게임에 나와요. 사진은 [사진 올리기] 하면 바로 저장되고, 명단(배우·캐릭터·설명)은 [명단 저장]을 눌러야 게임에 반영돼요.</p>
      <label>검색<input id="roleFilter" value="${esc(filter)}" placeholder="배우, 작품, 캐릭터"></label>
      <div class="ra-list">${list.map(({ a, ai }) => actorBlock(a, ai)).join("") || `<p class="muted">검색 결과가 없어요.</p>`}</div>
      <input type="file" id="roleFile" accept="image/*" hidden>`;
    const f = $("roleFilter");
    if (f) f.oninput = () => { filter = f.value; const pos = f.selectionStart; render(); const g = $("roleFilter"); g.focus(); try { g.setSelectionRange(pos, pos); } catch (e) {} };
  }

  function actorBlock(a, ai) {
    const n = a.chars.length, ph = a.chars.filter((x) => photos[a.name + "|" + x.name] || x.photo).length;
    const roster = inRoster(a.name), aph = (roster ? rosterPhoto(a.name) : photos["actor|" + a.name]) || (a.chars[0] && (photos[a.name + "|" + a.chars[0].name] || a.chars[0].photo));
    const sugg = (window.PB_ROLES?.[a.name] || []).filter((r) => !a.chars.some((x) => x.name === r[1]));
    return `<details class="adminrow ra-actor" ${open[a.name] ? "open" : ""} data-actor="${ai}">
      <summary><span class="ra-av">${aph ? `<img src="${esc(aph)}" alt="">` : ""}</span><b>${esc(a.name)}</b><span class="muted"> 캐릭터 ${n} · 사진 ${ph}/${n}${n < 2 ? " · ⚠ 2개 이상 필요" : ""}</span></summary>
      <div class="ra-chars">${a.chars.map((c, ci) => charCard(a, ai, c, ci)).join("")}</div>
      <div class="ra-add">
        ${sugg.length ? `<select data-ra-sugg="${ai}"><option value="">+ 출연작에서 캐릭터 추가</option>${sugg.map((r) => `<option value="${esc(r[1])}">${esc(r[0])} · ${esc(r[1])}</option>`).join("")}</select>` : ""}
        <button data-ra="addChar" data-ai="${ai}">+ 직접 입력해서 추가</button>
      </div>
      <div class="actions ra-actorbtns">
        ${roster ? `<span class="muted">프로필 사진: 월드컵 후보 사진 사용</span>` : `<button data-ra="actorPhoto" data-ai="${ai}">배우 프로필 사진 올리기</button>`}
        <button class="quiet" data-ra="delActor" data-ai="${ai}">배우 빼기</button>
      </div>
    </details>`;
  }

  function charCard(a, ai, c, ci) {
    const k = a.name + "|" + c.name, own = photos[k], url = own || c.photo;
    const g = "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent([c.work, c.name, a.name].filter(Boolean).join(" "));
    return `<article class="ra-char" data-ai="${ai}" data-ci="${ci}">
      <div class="ra-pic">${url ? `<img src="${esc(url)}" alt="">` : `<span class="muted">사진 없음</span>`}</div>
      <div class="ra-fields">
        <label>작품<input data-f="work" value="${esc(c.work)}"></label>
        <label>캐릭터<input data-f="name" value="${esc(c.name)}"></label>
        <label>성격<input data-f="trait" value="${esc(c.trait)}" placeholder="예: 순하고 말수 적은 허당"></label>
        <label>해시태그<input data-f="tags" value="${esc((c.tags || []).join(" "))}" placeholder="띄어쓰기로 구분"></label>
        <label>설명<textarea data-f="desc" rows="3" placeholder="안 본 사람을 위한 한 줄">${esc(c.desc)}</textarea></label>
      </div>
      <div class="ra-btns">
        <a class="ra-search" href="${g}" target="_blank" rel="noopener">구글 이미지 검색 ↗</a>
        <button class="primary" data-ra="upload" data-ai="${ai}" data-ci="${ci}">${url ? "사진 바꾸기" : "사진 올리기"}</button>
        ${own ? `<button data-ra="delPhoto" data-ai="${ai}" data-ci="${ci}">${c.photo ? "기본 사진으로" : "사진 삭제"}</button>` : ""}
        <button class="quiet" data-ra="delChar" data-ai="${ai}" data-ci="${ci}">캐릭터 빼기</button>
      </div>
    </article>`;
  }

  const mark = () => { dirty = true; };
  let target = null;

  async function savePhoto(key, file) {
    const { db, doc, setDoc, serverTimestamp, compressPhoto, guard } = api();
    if (!guard()) throw Error("관리자 로그인이 필요해요.");
    const url = await compressPhoto(file);
    await setDoc(doc(db, "rolePhotos", pid(key)), { key, url, updatedAt: serverTimestamp() });
    photos[key] = url;
  }
  async function delPhoto(key) {
    const { db, doc, deleteDoc } = api();
    await deleteDoc(doc(db, "rolePhotos", pid(key)));
    delete photos[key];
  }
  async function movePhoto(from, to) {
    if (!photos[from] || from === to) return;
    const { db, doc, setDoc, serverTimestamp } = api();
    await setDoc(doc(db, "rolePhotos", pid(to)), { key: to, url: photos[from], updatedAt: serverTimestamp() });
    photos[to] = photos[from];
    await delPhoto(from);
  }

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-ra]");
    if (!b || !b.closest("#roleAdmin")) return;
    const act = b.dataset.ra, ai = +b.dataset.ai, ci = +b.dataset.ci, a = lineup[ai];
    if (act === "save") {
      const { db, doc, setDoc, serverTimestamp, guard } = api();
      if (!guard()) return say("관리자 로그인이 필요해요.");
      const bad = lineup.filter((x) => x.chars.length < 2).map((x) => x.name);
      try {
        b.disabled = true; say("저장 중…");
        const clean = lineup.map((x) => ({ name: x.name.trim(), chars: x.chars.filter((c) => c.name.trim()).map((c) => ({ work: (c.work || "").trim(), name: c.name.trim(), trait: (c.trait || "").trim(), desc: (c.desc || "").trim(), tags: c.tags || [], ...(c.photo ? { photo: c.photo } : {}) })) })).filter((x) => x.name);
        await setDoc(doc(db, "roleConfig", "lineup"), { base: "cb1", actors: clean, updatedAt: serverTimestamp() });
        dirty = false; render();
        say("명단 저장 완료 · 게임에 바로 반영돼요." + (bad.length ? ` (캐릭터가 2개 미만이라 게임에 안 나오는 배우: ${bad.join(", ")})` : ""));
      } catch (err) { b.disabled = false; say("저장 실패: " + (err.code || err.message)); }
      return;
    }
    if (act === "reset") {
      if (!confirm("지금 화면의 명단을 캐스팅북 기본 명단(50명)으로 바꿀까요? [명단 저장]을 눌러야 게임에 반영돼요.")) return;
      lineup = defaults(); dirty = true; render(); say("기본 명단을 불러왔어요. 확인 후 [명단 저장]을 눌러 주세요."); return;
    }
    if (act === "addActor") {
      const name = (prompt("추가할 배우 이름") || "").trim();
      if (!name) return;
      if (lineup.some((x) => x.name === name)) return say(name + "은(는) 이미 명단에 있어요.");
      const known2 = (window.PB_ROLES?.[name] || []).slice(0, 2).map((r) => known(name, r[1]));
      lineup.push({ name, chars: known2 });
      open[name] = true; mark(); filter = ""; render();
      say(name + " 추가됨" + (known2.length ? " · 출연작에서 캐릭터 2개를 미리 넣었어요. 바꿔도 돼요." : " · 캐릭터를 2개 이상 직접 넣어 주세요.") + (inRoster(name) ? "" : " 월드컵 후보에 없는 배우라 프로필 사진도 올려 주세요."));
      return;
    }
    if (act === "delActor") {
      if (!confirm(a.name + "을(를) 명단에서 뺄까요? (올린 사진은 남아 있어요)")) return;
      lineup.splice(ai, 1); mark(); render(); return;
    }
    if (act === "addChar") { a.chars.push({ work: "", name: "", trait: "", desc: "" }); open[a.name] = true; mark(); render(); return; }
    if (act === "delChar") {
      const c = a.chars[ci];
      if (!confirm(`${c.work} ${c.name}을(를) 뺄까요?`)) return;
      a.chars.splice(ci, 1); mark(); render(); return;
    }
    if (act === "upload" || act === "actorPhoto") {
      if (act === "upload" && !a.chars[ci].name.trim()) return say("캐릭터 이름을 먼저 적어 주세요.");
      target = act === "upload" ? a.name + "|" + a.chars[ci].name : "actor|" + a.name;
      $("roleFile").value = ""; $("roleFile").click(); return;
    }
    if (act === "delPhoto") {
      const k = a.name + "|" + a.chars[ci].name;
      if (!confirm("이 사진을 삭제할까요?")) return;
      try { await delPhoto(k); render(); say("사진 삭제됨"); } catch (err) { say("삭제 실패: " + (err.code || err.message)); }
    }
  });

  document.addEventListener("change", async (e) => {
    const t = e.target;
    if (t.id === "roleFile" && t.files[0] && target) {
      const k = target; target = null;
      try { say("사진 압축·저장 중…"); await savePhoto(k, t.files[0]); render(); say(k.replace("|", " · ").replace("actor · ", "프로필 · ") + " 사진 저장 완료 · 게임에 바로 반영돼요."); }
      catch (err) { say("사진 저장 실패: " + (err.code || err.message)); }
      return;
    }
    if (t.matches("#roleAdmin [data-ra-sugg]") && t.value) {
      const a = lineup[+t.dataset.raSugg];
      a.chars.push(known(a.name, t.value)); open[a.name] = true; mark(); render(); return;
    }
    if (t.matches("#roleAdmin .ra-char input, #roleAdmin .ra-char textarea")) {
      const card = t.closest(".ra-char"), a = lineup[+card.dataset.ai], c = a.chars[+card.dataset.ci], f = t.dataset.f;
      const before = c.name;
      c[f] = f === "tags" ? t.value.split(/\s+/).map((x) => x.replace(/^#/, "")).filter(Boolean) : t.value; mark();
      if (f === "name" && before && t.value.trim() && before !== t.value.trim()) {
        try { await movePhoto(a.name + "|" + before, a.name + "|" + t.value.trim()); } catch (err) { say("사진 이름 옮기기 실패: " + (err.code || err.message)); }
      }
      render();
    }
  });
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d.matches?.("#roleAdmin details[data-actor]")) { const a = lineup[+d.dataset.actor]; if (a) open[a.name] = d.open; }
  }, true);

  window.pbRoleAdmin = { open() { if (!ready) load(); else render(); }, reset() { ready = false; lineup = []; photos = {}; render(); } };
})();

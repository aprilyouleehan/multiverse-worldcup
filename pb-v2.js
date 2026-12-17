/* PLANDER'S BREAK TIME · v2 화면 모음
   - 라운드 종료 / 결승 진출 / 우승 결과(LOCKED_04) / 랭킹·나의 기록·멀티버스 페이지
   - 확인창(confirm/alert 대체), 결과 카드 이미지 저장
   기존 게임 데이터(game, slots, archive, DELULU 기록) 구조는 바꾸지 않는다. */
{
  let LIME = "#d9f22a";
  const MV = [
    { k: "dating", label: "연애하고 싶은 사람", short: "연애", tag: "BOYFRIEND", icon: "heart" },
    { k: "marriage", label: "결혼하고 싶은 사람", short: "결혼", tag: "HUSBAND", icon: "ring" },
    { k: "delulu", label: "나의 최애 찾기", short: "DELULU", tag: "DELULU", icon: "star" },
  ];
  const ICON = {
    heart: '<path d="M20.8 8.6c0 4.7-8.8 10.5-8.8 10.5S3.2 13.3 3.2 8.6A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.6Z"/>',
    ring: '<path d="m8 5 4-3 4 3-4 4-4-4Z"/><circle cx="12" cy="14" r="7"/>',
    star: '<path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z"/>',
    trophy: '<path d="M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 13v6m-5 2h10"/>',
    crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8Z"/>',
    infinity: '<path d="M7 8c-2.8 0-4.5 1.8-4.5 4s1.7 4 4.5 4c3.5 0 6.5-8 10-8 2.8 0 4.5 1.8 4.5 4s-1.7 4-4.5 4c-3.5 0-6.5-8-10-8Z"/>',
    dna: '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M9 7h6M9 17h6M8 12h8"/>',
    user: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-7 7-7 2 0 3.6.6 4.8 1.7"/><circle cx="17.5" cy="17.5" r="3.5"/><path d="m20 20 2 2"/>',
    retry: '<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    save: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
    play: '<path d="M8 5v14l11-7L8 5Z" fill="currentColor"/>',
  };
  const svg = (n, size = 22, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  const LAUREL = (flip) =>
    `<svg class="pb-laurel ${flip ? "pb-flip" : ""}" viewBox="0 0 30 48" aria-hidden="true"><path d="M22 46C10 38 6 26 9 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>${[8, 15, 22, 29, 36]
      .map((y, i) => `<ellipse cx="${6 + i * 1.2}" cy="${y}" rx="5" ry="2.6" transform="rotate(-35 ${6 + i * 1.2} ${y})" fill="currentColor"/><ellipse cx="${15 + i * 0.4}" cy="${y + 3}" rx="5" ry="2.4" transform="rotate(30 ${15 + i * 0.4} ${y + 3})" fill="currentColor"/>`)
      .join("")}</svg>`;
  const nameOf = (id) => esc(P[id]?.name.split("(")[0] || "");
  const photo = (id, cls = "") =>
    `<div class="pb-ph ${cls}" data-photo="${id}"><div class="placeholder"><b>${nameOf(id)}</b><span>사진 확인 중…</span></div></div>`;
  const deluluState = () => {
    const ok = (d) => (d && d.phase === "result" && d.winner != null && P[d.winner] ? d : null);
    return ok(load("planders-delulu-v1", null)) || ok(load("planders-delulu-last", null));
  };
  const mvPick = (k) => (k === "delulu" ? (deluluState()?.winner ?? null) : (latestTheme(k)?.champ ?? null));
  const fmtDate = (iso) => {
    if (!iso) return "";
    const t = new Date(iso);
    return isNaN(t) ? "" : `${t.getFullYear()}.${String(t.getMonth() + 1).padStart(2, "0")}.${String(t.getDate()).padStart(2, "0")}`;
  };
  const hostSay = (html) =>
    `<div class="pb-host"><div class="pb-host-img" aria-hidden="true"></div><div class="pb-host-bubble"><small>MC · 한실장</small><p>${html}</p></div></div>`;

  /* ---------- 확인창 (브라우저 confirm/alert 대체) ---------- */
  const askEl = document.createElement("dialog");
  askEl.className = "pb-ask";
  document.body.append(askEl);
  window.pbAsk = (msg, onYes, yes = "확인", no = "취소", onNo) => {
    askEl.innerHTML = `<p>${esc(msg).replace(/([.?!]) /g, "$1<br>")}</p><div><button data-ask="no">${esc(no)}</button><button data-ask="yes" class="primary">${esc(yes)}</button></div>`;
    askEl.onclick = (e) => {
      const b = e.target.closest("[data-ask]");
      if (!b) return;
      askEl.close();
      if (b.dataset.ask === "yes") onYes?.();
      else onNo?.();
    };
    try {
      askEl.showModal();
    } catch (e) {
      askEl.setAttribute("open", "");
    }
  };
  window.pbNotice = (msg) => {
    askEl.innerHTML = `<p>${esc(msg).replace(/([.?!]) /g, "$1<br>")}</p><div><button data-ask="yes" class="primary">확인</button></div>`;
    askEl.onclick = (e) => e.target.closest("[data-ask]") && askEl.close();
    try {
      askEl.showModal();
    } catch (e) {
      askEl.setAttribute("open", "");
    }
  };

  const baseDialog = dialog;
  // 팝업 바깥(어두운 부분)을 누르면 닫힘
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener("close", () => modal.classList.remove("pb-card-modal"));
  dialog = function (title, body) {
    modal.classList.remove("pb-welcome-modal", "pb-card-modal");
    baseDialog(title, body);
  };

  /* ---------- 라운드 종료 / 결승 진출 ---------- */
  const ROUND_TALK = {
    256: "첫 번째 대규모 탈락! 128명이 살아남았어요.<br>아직은 몸풀기입니다.",
    128: "64강부터는 진짜 취향이 드러나기 시작해요.<br>이제 고르기 좀 힘드시죠?",
    64: "32강 진출자 확정!<br>여기까지 온 사람들은 다 이유가 있어요.",
    32: "16강이에요. 한 명 한 명이 다 아깝네요.",
    16: "8강! 마음이 점점 한쪽으로 기울고 있죠?",
    8: "4강입니다. 이제 정말 얼마 안 남았어요.",
  };
  function clearView() {
    const prev = game.rounds[game.rounds.length - 2],
      next = current(),
      th = themeOf(game),
      T = PB_PLAY[th] || PB_PLAY.favorite;
    if (next.size === 2) {
      const [a, b] = [next.matches[0].a, next.matches[0].b];
      return `<section class="pbx pbx-final-intro"><div class="pbx-kicker">${T.kicker}</div><div class="pbx-script">The Final</div><h1 class="pbx-brush">결승 진출!</h1><p class="pbx-lead">256명 중 살아남은 단 두 사람.</p><div class="pbx-duo">${photo(a, "pbx-duo-card")}<b class="pbx-vs">VS</b>${photo(b, "pbx-duo-card")}</div><div class="pbx-duo-names"><b>${nameOf(a)}</b><b>${nameOf(b)}</b></div>${hostSay("드디어 결승입니다.<br>마지막 선택, 후회 없이 골라주세요.")}<button class="pbx-go" id="nextRound">결승 시작하기 →</button><div class="pbx-links"><button id="undo">↶ 이전 선택</button><button id="pause">쉬었다 하기</button></div></section>`;
    }
    const survivors = prev.wins,
      showFaces = survivors.length <= 16;
    return `<section class="pbx pbx-clear"><div class="pbx-kicker">${T.kicker}</div><div class="pbx-check">✓</div><h1 class="pbx-brush">${roundName(prev.size)} 완료!</h1><p class="pbx-lead">${roundName(next.size)} 진출자 <b>${survivors.length}명</b>이 결정됐어요.</p><div class="pbx-steps">${[256, 128, 64, 32, 16, 8, 4, 2]
      .map((n) => `<span class="${n > next.size ? "past" : n === next.size ? "on" : ""}">${roundName(n)}</span>`)
      .join("")}</div>${showFaces ? `<div class="pbx-faces">${survivors.map((id) => photo(id, "pbx-face")).join("")}</div>` : ""}${hostSay(ROUND_TALK[prev.size] || "다음 라운드도 준비되셨죠?")}<button class="pbx-go" id="nextRound">${roundName(next.size)} 시작하기 →</button><div class="pbx-links"><button id="undo">↶ 이전 선택</button><button id="pause">쉬었다 하기</button></div></section>`;
  }

  /* ---------- 우승 결과 (LOCKED_04) ---------- */
  function rankRows(k, metric) {
    try {
      return window.pbRank?.ranked(k, metric) || [];
    } catch (e) {
      return [];
    }
  }
  function resultView() {
    const w = game.champ,
      th = themeOf(game),
      T = PB_PLAY[th] || PB_PLAY.favorite,
      d = game._dna || analyse(game),
      themeLabel = th === "marriage" ? "결혼" : "연애",
      champRow = rankRows(th, "champ").find((r) => r.id === w),
      top5 = rankRows(th, "wins").slice(0, 5),
      axisTag = d.title;
    const dna = d.axes
      .map((v, i) => {
        const n = v.left + v.right,
          p = n ? Math.round((v.left / n) * 100) : 50;
        return `<div class="pbr-axis"><div><span>${AXES[i].l} <b>${n ? p + "%" : "–"}</b></span><span>${n ? 100 - p + "%" : "–"} ${AXES[i].r}</span></div><i><u style="width:${p}%"></u></i></div>`;
      })
      .join("");
    const mv = MV.map(({ k, short, icon }) => {
      const id = mvPick(k),
        here = k === th;
      return id == null
        ? `<button class="pbr-mv pbr-mv-empty" ${k === "delulu" ? 'data-dl="enter"' : `data-pb-start="${k}"`}><div class="pbr-mv-head">${svg(icon, 15)}<span>${short}</span><em>미진행</em></div><div class="pbr-mv-body"><span class="pbr-q">?</span><small>지금<br>플레이하기</small>${svg("play", 18, "pbr-play")}</div></button>`
        : `<div class="pbr-mv ${here ? "pbr-mv-here" : ""}"><div class="pbr-mv-head">${svg(icon, 15)}<span>${short}</span><em class="pbr-done">완료 ✓</em></div><div class="pbr-mv-body"><b>${nameOf(id)}</b>${photo(id, "pbr-mv-ph")}</div></div>`;
    }).join("");
    return `<section class="pbr">
<h1 class="pbr-title">${LAUREL(0)}<span>최종 1인 결정!</span>${LAUREL(1)}</h1>
<div class="pbr-hero"><div class="pbr-photo-wrap">${photo(w, "pbr-photo")}</div>
<div class="pbr-win"><div class="pbr-stars">★ ★ ★</div><div class="pbr-ribbon">FINAL WINNER</div><div class="pbr-name"><b>${nameOf(w)}</b></div><p class="pbr-win-line">255번의 선택 끝에<br>남은 단 한 사람</p></div></div>
<div class="pbr-type">${svg("user", 22)}<span class="pbr-type-label">당신의 이상형 유형</span><b>${esc(axisTag)}</b><i></i><p>${esc(d.description)}</p></div>
<div class="pbr-grid"><div class="pbr-box pbr-dna"><h3>${svg("dna", 18)} 나의 취향 DNA</h3>${dna}</div>
<div class="pbr-side"><div class="pbr-box pbr-rank"><h3>${svg("trophy", 18)} ${themeLabel} 이상형 월드컵 랭킹</h3><div class="pbr-nums"><div><small>실시간 순위</small><b>${champRow?.rank ? champRow.rank + "위" : "–"}</b></div><div><small>전체 우승 횟수</small><b>${champRow?.champ ? champRow.champ + "회" : "–"}</b></div></div></div>
<div class="pbr-box pbr-top"><h3>${svg("crown", 18)} 전체 TOP 5</h3>${top5.length ? top5.map((r, i) => `<div class="pbr-top-row ${r.id === w ? "me" : ""}"><span>${i + 1}</span>${photo(r.id, "pbr-top-ph")}<b>${nameOf(r.id)}</b>${r.id === w ? svg("heart", 14) : ""}</div>`).join("") : '<p class="pbr-empty">공개 랭킹이 아직 없어요.</p>'}</div></div></div>
<div class="pbr-actions"><button id="start">${svg("retry", 18)} 다시 하기</button><button id="pbShareText">${svg("share", 18)} 결과 공유하기</button><button class="primary" id="shareResult">${svg("save", 18)} 나의 결과 카드 저장</button></div>
<details class="pbr-more"><summary>더보기</summary><div class="pbr-more-in"><button id="top16">나의 TOP 16</button><button id="path">우승자의 승리 과정</button><button id="historyBtn">전체 경기 결과</button>${game._archived ? "" : '<button id="undo">결승 선택 되돌리기</button>'}<button id="homeBtn">홈으로</button></div></details>
</section>`;
  }

  /* ---------- 페이지: 랭킹 / 나의 기록 / 멀티버스 ---------- */
  const pageState = { rank: { theme: "overall", metric: "wins", all: false, q: "", page: 1 } };
  let pageReturn = "home";
  window.pbOpenPage = (kind, opts = {}) => {
    if (kind === "history") kind = "multi"; // 나의 기록은 MY MULTIVERSE로 통합
    if (kind === "rank") Object.assign(pageState.rank, { all: false, q: "", page: 1 }, opts, { metric: "wins" });
    if (kind === "daily") dailyLoad();
    if (kind === "role") roleLoad();
    if (!String(view).startsWith("pg-")) pageReturn = view;
    view = "pg-" + kind;
    if (modal.open) modal.close();
    render();
    window.scrollTo(0, 0);
  };
  function pageHead(title, sub) {
    return `<div class="pbg-head"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>`;
  }
  function rankPage() {
    const S = pageState.rank,
      tabs = [
        ["overall", "전체"],
        ["dating", "연애"],
        ["marriage", "결혼"],
      ],
      metrics = [
        ["wins", "득표"],
        ["champ", "우승"],
        ["rate", "승률"],
      ];
    let rows = rankRows(S.theme, S.metric);
    if (S.all) {
      /* 더보기: 256명 전원을 한 페이지에 (집계에 없는 후보는 0표로 맨 아래) */
      const seen = new Set(rows.map((r) => r.id));
      rows = rows.concat(P.map((p, id) => id).filter((id) => P[id] && !seen.has(id)).map((id) => ({ id, wins: 0, champ: 0, games: 0, rank: null })));
    } else rows = rows.filter((r) => (S.metric === "rate" ? r.games >= 5 : S.metric === "champ" ? r.champ > 0 : r.wins > 0));
    if (S.q) rows = rows.filter((r) => [P[r.id].name, P[r.id].keyword].some((v) => String(v || "").toLowerCase().includes(S.q.toLowerCase())));
    const per = 20,
      pages = Math.max(1, Math.ceil(rows.length / per));
    S.page = Math.min(pages, Math.max(1, S.page));
    const list = S.all ? rows : rows.slice(0, 10);
    const val = (r) => (S.metric === "rate" ? ((r.wins / r.games) * 100).toFixed(1) + "%" : S.metric === "champ" ? r.champ.toLocaleString() + "회" : r.wins.toLocaleString() + "표");
    const myPick = S.theme === "overall" ? null : mvPick(S.theme);
    const when = window.pbRank?.publishedAt?.();
    return `<section class="pbg pbg-rankpage"><div class="pbg-hero"><h1>RANKING</h1><p>${S.all ? "256명 전체 순위" : "지금 이 순간 가장 사랑받는 사람들"}</p></div>
<div class="pbg-tabs">${tabs.map(([k, v]) => `<button data-pg-rank-theme="${k}" class="${S.theme === k ? "on" : ""}">${v}</button>`).join("")}</div>
${S.all ? `<input class="pbg-search" id="pgRankSearch" type="search" value="${esc(S.q)}" placeholder="이름 또는 작품 검색">` : ""}
<div class="pbg-rank">${list.length ? list.map((r) => {
      const n = r.rank;
      return `<div class="pbg-row ${n && n <= 3 ? "top top" + n : ""} ${r.id === myPick ? "me" : ""}"><span class="pbg-n">${n && n <= 3 ? svg("crown", 20) : ""}<b>${n ?? "–"}<small>위</small></b></span>${photo(r.id, "pbg-ph")}<b class="pbg-nm">${nameOf(r.id)}${r.id === myPick ? '<em>MY PICK</em>' : ""}</b><span class="pbg-v">${val(r)}</span></div>`;
    }).join("") : `<p class="pbg-empty">${S.q ? "검색 결과가 없어요." : "아직 공개된 집계가 없어요."}</p>`}</div>
${S.all ? `<p class="pbg-count">총 <b>${rows.length}</b>명</p>` : rows.length > 10 ? `<button class="pbg-more" data-pg-rank-all>전체 랭킹 더보기 →</button>` : ""}
<p class="pbg-note">같은 점수는 공동 순위 · 관리자가 공개할 때 갱신돼요${when ? " · " + esc(when.toLocaleString("ko-KR")) : ""}${window.PB_PREVIEW ? " · 시제품 예시 데이터" : ""}</p></section>`;
  }
  function historyPage() {
    const dl = deluluState(),
      nick = window.pbRank?.nick?.() || "";
    const card = (k, icon, title) => {
      const a = latestTheme(k);
      return a
        ? `<button class="pbg-card" data-pb-result="${k}"><span class="pbg-ic">${svg(icon, 24)}</span><span><b>${title}</b><em>우승자 : ${nameOf(a.champ)}</em><small>플레이 : ${fmtDate(a.finished || a.created)}${a.dna?.title ? " · " + esc(a.dna.title) : ""}</small></span>${photo(a.champ, "pbg-card-ph")}</button>`
        : `<button class="pbg-card pbg-card-empty" data-pb-start="${k}"><span class="pbg-ic">${svg(icon, 24)}</span><span><b>${title}</b><small>아직 플레이 기록이 없어요 · 시작하기 →</small></span></button>`;
    };
    const dlCard = dl
      ? `<button class="pbg-card" data-dl="enter"><span class="pbg-ic">${svg("star", 24)}</span><span><b>DELULU 서바이벌</b><em>최종 선택 : ${nameOf(dl.winner)}</em><small>생존 과정 : 256명 → ${dl.stages.map((x) => x.kept.length + "명").join(" → ")}</small><small>플레이 : ${fmtDate(dl.created)}</small></span>${photo(dl.winner, "pbg-card-ph")}</button>`
      : `<button class="pbg-card pbg-card-empty" data-dl="enter"><span class="pbg-ic">${svg("star", 24)}</span><span><b>DELULU 서바이벌</b><small>아직 플레이 기록이 없어요 · 시작하기 →</small></span></button>`;
    return `<section class="pbg">${pageHead("나의 기록", (nick ? esc(nick) + "님의" : "나의") + " 멀티버스 기록")}<div class="pbg-cards">${card("dating", "heart", "연애 월드컵")}${card("marriage", "ring", "결혼 월드컵")}${dlCard}</div>
<div class="pbg-circles"><button data-pg-go="home">${svg("retry", 22)}<span>다시 플레이하기</span></button><button data-pb="multi">${svg("infinity", 22)}<span>멀티버스 보기</span></button></div>
<p class="pbg-note">현재 브라우저에서 완료한 최신 결과 기준</p></section>`;
  }
  function multiPage() {
    const ids = MV.map(({ k }) => mvPick(k)),
      [bf, hb, dl] = ids,
      done = ids.filter((x) => x != null).length;
    const dls = deluluState();
    const row = (i) => {
      const { k, icon } = MV[i],
        id = ids[i],
        title = ["연애 월드컵 우승자", "결혼 월드컵 우승자", "DELULU 최종 선택"][i];
      if (id == null)
        return `<button class="pbm-row empty ${i === 2 ? "dl" : ""}" ${k === "delulu" ? 'data-dl="enter"' : `data-pb-start="${k}"`}><span class="pbm-q">?</span><span><small>${title}</small><b>아직 진행 전 · 플레이하기 →</b></span></button>`;
      const a = k === "delulu" ? null : latestTheme(k);
      const meta =
        k === "delulu"
          ? `${window.pbDeluluType?.() ? esc(window.pbDeluluType()) + " · " : ""}${fmtDate(dls.created)}`
          : `${a?.dna?.title ? esc(a.dna.title) + " · " : ""}${fmtDate(a?.finished || a?.created)}`;
      return `<button class="pbm-row ${i === 2 ? "dl" : ""}" ${k === "delulu" ? 'data-dl="enter"' : `data-pb-result="${k}"`}>${photo(id, "pbm-ph")}<span><small>${title}</small><b>${nameOf(id)}</b><em>${meta}</em></span>${svg(icon, 22, "pbm-ic")}</button>`;
    };
    const jong = (w) => {
      const c = String(w).charCodeAt(String(w).length - 1);
      return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0;
    };
    const nm = (id) => `<b>${nameOf(id)}</b>`;
    const rang = (id) => nm(id) + (jong(nameOf(id)) ? "이랑" : "랑");
    const eul = (id) => nm(id) + (jong(nameOf(id)) ? "을" : "를");
    const wa = (id) => nm(id) + (jong(nameOf(id)) ? "과" : "와");
    const yrs = (id, max) => 1 + ((id * 7 + 3) % max);
    const me = esc(window.pbRank?.nick?.() || "") || "나";
    let story;
    if (done < 3) story = `아직 <b>${3 - done}개</b>의 세계가 남았어요.<br>모두 플레이하면<br>나만의 멀티버스 스토리가 완성돼요.`;
    else if (bf === hb && hb === dl) story = `${rang(bf)} 연애하고<br>${rang(bf)} 결혼하고<br>이상형도 ${nm(bf)}인<br>오늘도 행복한 <b>${me}</b> 😍`;
    else if (bf === hb) story = `${rang(bf)} ${yrs(bf, 7)}년 연애 끝에 결혼 골인!<br>그런데 마음 한켠엔 언제나 ${nm(dl)}…<br>오늘도 행복한 <b>${me}</b> 😍`;
    else if (dl === bf) story = `${rang(bf)} ${yrs(bf, 7)}년 연애 끝에 헤어지고<br>${rang(hb)} ${yrs(hb, 3)}년 뜨겁게 연애하다 결혼 성공!<br>하지만 첫사랑 ${eul(bf)} 못 잊는<br>오늘도 행복한 <b>${me}</b> 😍`;
    else if (dl === hb) story = `${rang(bf)} ${yrs(bf, 7)}년 연애 끝에 헤어지고<br>이상형 ${wa(hb)} 운명처럼 만나 결혼 성공!<br>꿈을 이룬<br>오늘도 행복한 <b>${me}</b> 😍`;
    else story = `${rang(bf)} ${yrs(bf, 7)}년 연애 끝에 헤어지고<br>${rang(hb)} ${yrs(hb, 3)}년 뜨겁게 연애하다 결혼 성공!<br>하지만 언제나 이상형은 ${nm(dl)}인<br>오늘도 행복한 <b>${me}</b> 😍`;
    return `<section class="pbg pbm">${pageHead('MY MULTIVERSE<small>OVERALL RESULT</small>', "")}<div class="pbm-list">${row(0)}${row(1)}<div class="pbm-plus">+</div>${row(2)}</div><p class="pbm-story">${story}</p><div class="pbm-actions"><button class="pbg-primary" id="pbMultiCard" ${done ? "" : "disabled"}>나의 멀티버스 저장 ${svg("save", 18)}</button><button class="pbg-more pbm-rankbtn" id="socialRank">전체 랭킹 ${svg("trophy", 17)}</button></div><p class="pbm-tip">카드를 누르면 각 게임의 결과 화면으로 이동해요</p></section>`;
  }

  /* ---------- 오늘의 대결 ---------- */
  const today = () => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  };
  /* 날짜·질문 번호마다 서로 다른 두 사람 (같은 질문이라도 날이 바뀌면 보기도 바뀜, 약 650일간 같은 짝 반복 없음) */
  function dailyPair(key) {
    const N = P.length, total = (N * (N - 1)) / 2;
    let idx = hashStr("pair|" + key) % total;
    let a = 0;
    while (idx >= N - 1 - a) { idx -= N - 1 - a; a++; }
    const b = a + 1 + idx;
    return hashStr("side|" + key) % 2 ? [b, a] : [a, b];
  }
  const daily = { day: null, res: null, busy: false, n: 0 };
  /* 집계는 기다리지 않는다: 화면부터 띄우고, 서버 집계는 늦게 와도(최대 8초) 합쳐서 갱신 */
  const localVote = (k) => { try { const v = localStorage.getItem(k); return v === "a" || v === "b" ? v : null; } catch (e) { return null; } };
  const loadVotes = (key) => Promise.race([
    Promise.resolve(window.pbDaily?.load(key)).then((r) => r || { a: 0, b: 0, mine: null, ok: false }),
    new Promise((res) => setTimeout(() => res({ a: 0, b: 0, mine: null, ok: false, slow: true }), 8000)),
  ]).catch(() => ({ a: 0, b: 0, mine: null, ok: false }));
  const mergeVotes = (cur, r) => {
    if (cur && cur.mine && !r.mine) { r.mine = cur.mine; r[cur.mine]++; }
    return r;
  };
  /* 오늘의 대결 + 추가 질문: 키 = 날짜(기본) 또는 날짜~N(추가 N번째) */
  async function dailyLoad(n) {
    daily.n = n || 0;
    const key = (daily.day = today() + (daily.n ? "~" + daily.n : ""));
    daily.res = { a: 0, b: 0, mine: localVote("pb-daily-" + key), ok: true, pending: true };
    if (view === "pg-daily") render();
    const r = await loadVotes(key);
    if (daily.day !== key) return;
    if (!r.mine) r.mine = localVote("pb-daily-" + key);
    daily.res = mergeVotes(daily.res, r);
    if (view === "pg-daily") render();
  }
  const DAILY_Q = [
    "오늘 점심 같이 먹고 싶은 사람",
    "어젯밤 남사친이 느닷없이 고백했다. 누구?",
    "매일 아침 모닝콜 해주면 좋겠다?",
    "퇴근하고 회사 앞으로 데리러 와 준다면?",
    "야근하는 날 커피 사 들고 찾아온다면?",
    "비 오는 날 우산 하나 같이 쓰고 싶은 사람",
    "금요일 저녁, 치맥 같이 할 사람",
    "주말에 갑자기 드라이브 가자고 연락 온다면?",
    "회식 끝나고 집까지 데려다준다면?",
    "새벽 2시, 보고 싶다고 연락 온다면?",
    "내 생일에 깜짝 파티 열어줄 것 같은 사람",
    "같이 여행 가면 더 재밌을 사람",
    "엘리베이터에 단둘이 갇혔다. 누구랑?",
    "부모님께 소개하고 싶은 사람",
    "출근길에 우연히 마주치면 하루 종일 설렐 사람",
    "점심시간에 산책 같이 하고 싶은 사람",
    "아플 때 죽 사 들고 와 줄 것 같은 사람",
    "죽을 때까지 절대 못 잊을 전남친은?",
    "무인도에 한 명만 데려간다면?",
    "하와이 한 달 살기 같이 가고 싶은 사람은?",
    "월요병을 한 방에 낫게 해줄 사람",
    "월급날 소고기 사주고 싶은 사람",
    "내 카톡 답장 1분 만에 해줄 것 같은 사람",
    "같이 라면 먹고 갈래? 물어보고 싶은 사람",
    "내 흑역사 사진 다 봐도 괜찮은 사람",
    "노래방에서 듀엣 하고 싶은 사람",
    "새벽 편의점 데이트 하고 싶은 사람",
    "내 최애 맛집 알려주고 싶은 사람",
    "눈 오는 날 첫눈 같이 맞고 싶은 사람",
    "연말 시상식 같이 보며 수다 떨 사람",
    "이 사람이랑이면 등산도 간다",
    "캠핑 가서 불멍 같이 할 사람",
    "놀이공원 교복 데이트 하고 싶은 사람",
    "같이 넷플릭스 정주행 하고 싶은 사람",
    "전화 한 통에 1시간 순삭될 사람",
    "싸워도 먼저 연락할 것 같은 사람",
    "우리 집 강아지가 제일 좋아할 사람",
    "결혼식 축가 불러줬으면 하는 사람",
    "길 가다 번호 물어보면 바로 줄 사람",
    "내 생일 케이크 초 같이 끄고 싶은 사람",
    "방탈출 카페 같이 가면 든든할 사람",
    "크리스마스 이브에 연락 오면 좋겠는 사람",
    "이 사람 앞에선 내숭 100%",
    "이 사람 앞에선 내숭 0%",
    "세상에 단 둘만 남는다면?",
    "같이 셀카 찍으면 인생샷 나올 사람",
    "월요일 아침 9시, 출근길 버스 옆자리",
    "단톡방에 실수로 고백 보냈다. 받는 사람은?",
    "10년 뒤에도 연락하고 있을 것 같은 사람",
    "오늘 퇴근 후 딱 한 잔, 누구랑?",
    "첫눈 오는 날 고백받고 싶은 사람",
    "벚꽃길에서 손 잡고 걷고 싶은 사람",
    "노을 보면서 어깨에 기대고 싶은 사람",
    "내 이름을 제일 다정하게 불러줄 것 같은 사람",
    "내가 울 때 아무 말 없이 안아줄 사람",
    "10주년 기념일을 같이 보내고 싶은 사람",
    "비행기 옆자리에 앉았다. 설렘 폭발은?",
    "카페에서 내 커피까지 계산해 둔 사람",
    "내 손글씨 편지 받으면 감동받을 사람",
    "별 보러 가자고 차 문 열어줄 것 같은 사람",
    "결혼하면 아침밥 해줄 것 같은 사람",
    "같이 늙어가는 상상이 되는 사람",
    "헤어지는 길에 한 번 더 돌아볼 것 같은 사람",
    '"오늘 예쁘다" 한마디에 하루 종일 웃게 될 사람',
    "고백하다 혀 꼬여도 귀여울 사람",
    "같이 길 잃어도 웃고 있을 사람",
    "내 잠꼬대 듣고도 사랑해 줄 사람",
    "소개팅 나갔는데 전남친 친구가 나왔다. 누구?",
    "우리 엄마 잔소리 같이 들어줄 사람",
    "노래방에서 탬버린 제일 열심히 칠 사람",
    "데이트 중 내가 넘어졌다. 같이 넘어져 줄 사람",
    "방귀 터도 끝까지 사랑해 줄 사람",
    "회사 워크숍 장기자랑 파트너",
    "썸 타다 카톡 오타로 들킬 것 같은 사람",
    "놀이공원 귀신의 집에서 나보다 더 소리 지를 사람",
    "치킨 마지막 한 조각 양보해 줄 사람",
    "공포영화 보다 정전됐다. 옆에 있었으면 하는 사람",
    "새벽 3시 엘리베이터가 멈췄다. 같이 갇힐 사람",
    "좀비 사태 발생! 같이 도망칠 사람",
    "폐가 체험, 손 꼭 잡아줄 사람",
    "한밤중 낯선 발소리. 지켜줄 것 같은 사람",
    "무서운 꿈 꾸고 전화하면 바로 받아줄 사람",
    "캠핑 가서 텐트 밖 이상한 소리, 먼저 나가볼 사람",
    "타임루프에 갇혔다. 매일 다시 만나고 싶은 사람",
    "우산 하나에 어깨 닿았다. 심장 터질 사람",
    "드라마 키스신 따라 해보고 싶은 사람",
    "셔츠 단추 하나 풀었을 때 더 설렐 사람",
    "젖은 머리로 문 열어주면 설렐 사람",
    "백허그가 제일 잘 어울리는 사람",
    "귓속말로 내 이름 불러줬으면 하는 사람",
    "같이 커플 잠옷 입고 싶은 사람",
    "눈 마주치면 먼저 피할 것 같은 사람",
    "내 전남친 앞에서 손 잡아줄 사람",
    "질투하면 제일 귀여울 사람",
    "싸우고 나서 꽃 들고 찾아올 사람",
    "내 편 안 들어주면 서운할 사람",
    "화났을 때 무표정이 제일 무서울 사람",
    "내 생일 까먹으면 제일 용서 안 될 사람",
    "읽씹하면 제일 애탈 사람",
    "다른 이성이랑 웃고 있으면 질투 폭발할 사람",
    "전 연인과 우연히 재회했다. 누구?",
    "계약 결혼 제안이 왔다. 수락할 사람",
    "같은 회사 비밀 사내연애 하고 싶은 사람",
    "우리 집 옆집으로 이사 왔다. 누구?",
    "맞선 자리에 나왔다. 바로 결혼할 사람",
    "내 경호원이 되어줄 사람",
    "100일 동안 같이 살아야 한다면?",
    "소원 하나 들어주는 지니로 나타났다. 누구?",
    "10년 만에 동창회에서 만났다. 설렐 사람",
    "내 첫사랑 역할로 다시 만나고 싶은 사람",
    "드라마 속 남주가 된다면 누가 어울릴까",
    "나만 아는 단골 가게 사장님이라면?",
  ];
  const hashStr = (str) => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  /* 질문: 날마다 섞인 순서로 하나씩, 다 돌면 다시 처음부터 (무제한) */
  function dailyQuestion(key) {
    const [day, n] = String(key).split("~");
    const L = DAILY_Q.length, k = +n || 0, round = Math.floor(k / L);
    const order = shuffled(L, day + "|" + round);
    return DAILY_Q[order[k % L]];
  }
  function dailyPage() {
    const day = daily.day || today(),
      [a, b] = dailyPair(day),
      r = daily.res,
      _pf = setTimeout(() => { for (let k = 1; k <= 2; k++) { const [x, y] = dailyPair(today() + "~" + ((daily.n || 0) + k)); window.pbPrefetchPhoto?.(x); window.pbPrefetchPhoto?.(y); } }, 400),
      d = new Date(day.split("~")[0] + "T00:00:00");
    const head = `<div class="pbg-head pbd-head"><small>${daily.n ? "BONUS MATCH #" + daily.n : "TODAY'S MATCH"} · ${d.getMonth() + 1}.${d.getDate()}</small><h1>${((q) => { const w = q.split(" "); if (w.length < 2) return esc(q); let best = 1, diff = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(" ").length - w.slice(i).join(" ").length) + (w[i - 1].length < 2 ? 6 : 0); if (d < diff) { diff = d; best = i; } } const l1 = w.slice(0, best).join(" "), l2 = w.slice(best).join(" "), n = Math.max(l1.length, l2.length); return `<span style="font-size:min(${Math.min(54, Math.floor(345 / n))}px,${Math.min(13.5, (88 / n).toFixed(2))}vw)"><span>${esc(l1)}</span><br><em>${esc(l2)}</em></span>`; })(dailyQuestion(day))}</h1></div>`;
    if (!r) return `<section class="pbg pbd">${head}<p class="pbg-empty">불러오는 중…</p></section>`;
    const voted = !!r.mine,
      total = r.a + r.b,
      pa = total ? Math.round((r.a / total) * 100) : 50,
      pb = 100 - pa;
    const card = (id, side, pct) =>
      `<button class="pbd-card ${voted ? (r.mine === side ? "mine" : "other") : ""}" data-daily="${side}" ${voted ? "disabled" : ""}>${photo(id, "pbd-ph")}<b>${nameOf(id)}</b><small>${esc(P[id].keyword || P[id].cat || "")}</small>${voted && !r.pending ? `<em>${pct}%</em>` : ""}</button>`;
    return `<section class="pbg pbd">${head}<div class="pbd-duo">${card(a, "a", pa)}<span class="pbd-vs">VS</span>${card(b, "b", pb)}</div>${
      voted ? `<div class="pbd-bar"><i style="width:${r.pending ? 50 : pa}%"></i></div><p class="pbd-count">${r.pending ? "집계 불러오는 중…" : total ? `총 ${total}명 투표` : "첫 번째 투표예요"}${r.ok || r.pending ? "" : r.slow ? " · 집계가 늦어지고 있어요" : " · 집계 연결 확인 필요"}</p><button class="pbd-next" data-daily-next>다른 질문 해보기 →</button>` : ""
    }<p class="pbg-note">매일 자정, 새로운 질문으로 바뀌어요${window.PB_PREVIEW ? " · 시제품 예시 데이터" : ""}</p></section>`;
  }



  /* ---------- 나의 북두칠성: 256명을 일곱 자리에 직접 배치 ---------- */
  const STAR_SLOTS = ["헤어진 남자친구", "중학교 때 첫사랑", "오래된 남사친", "이상형, 내 최애", "가장 최근 썸 탔던 사람", "이번에 소개팅한 사람", "맨날 날 쫓아다니는 애"];
  /* 북두칠성 좌표 (가로 390 × 세로 470 기준 %) : 손잡이 3개 → 국자 4개 */
  /* 실제 북두칠성 별 위치(적경·적위)를 그대로 비율 맞춰 옮김: 알카이드→미자르→알리오스→메그레즈→두베→메라크→페크다 */
  const STAR_PTS = [[12.7,10.0],[37.9,15.8],[46.9,30.5],[57.3,49.8],[87.3,82.2],[67.5,90.0],[48.6,65.5]];
  const STAR_EN = ["Ex-Boyfriend", "Middle School Crush", "Longtime Guy Friend", "Dream Guy", "Latest Situationship", "Latest Blind Date", "The Guy Who Won't Give Up"];
  const STAR_LAB = ["b", "r", "r", "r", "t", "l", "l"];
  const STAR_LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]];
  const star = { sel: null, slots: null, order: null };
  const starLoad = () => {
    if (!star.slots) {
      try { star.slots = JSON.parse(localStorage.getItem("pb-star-v1") || "null")?.slots; } catch (e) {}
      if (!Array.isArray(star.slots) || star.slots.length !== 7) star.slots = Array(7).fill(null);
    }
    if (!star.order) star.order = P.map((p, i) => i).sort((a, b) => nameOf(a).localeCompare(nameOf(b), "ko"));
  };
  const starSave = () => { try { localStorage.setItem("pb-star-v1", JSON.stringify({ slots: star.slots, at: Date.now() })); } catch (e) {} };
  function starPage() {
    starLoad();
    const used = new Set(star.slots.filter((x) => x != null));
    const full = used.size === 7;
    const lines = STAR_LINES.map(([a, b]) => `<line x1="${STAR_PTS[a][0]}" y1="${STAR_PTS[a][1]}" x2="${STAR_PTS[b][0]}" y2="${STAR_PTS[b][1]}"/>`).join("");
    const slots = STAR_SLOTS.map((lab, k) => {
      const id = star.slots[k], [x, y] = STAR_PTS[k];
      const target = star.sel != null && id !== star.sel;
      return id != null
        ? `<button class="pbs-slot on pos-${STAR_LAB[k]}${target ? " tgt" : ""}" data-star-slot="${k}" style="left:${x}%;top:${y}%"><i class="pbs-ph" data-star-pid="${id}"></i><em><b>${nameOf(id)}</b><span>${lab}</span></em></button>`
        : `<button class="pbs-slot pos-${STAR_LAB[k]}${target ? " tgt" : ""}" data-star-slot="${k}" style="left:${x}%;top:${y}%"><i class="pbs-ph">+</i><em><b class="pbs-lab">${lab}</b></em></button>`;
    }).join("");
    const tip = star.sel != null ? `<b>${nameOf(star.sel)}</b> · 넣을 자리를 눌러요` : full ? "완성! 다른 카드를 끌어다 놓으면 바꿔 끼워져요" : "카드를 <b>위로 끌어서</b> 원하는 자리에 놓아요";
    const cards = star.order.map((id) => `<button class="pbs-card${used.has(id) ? " used" : ""}${star.sel === id ? " sel" : ""}" data-star-card="${id}"><i data-star-pid="${id}"></i><b>${nameOf(id)}</b></button>`).join("");
    return `<section class="pbs"><div class="pbs-hd"><h1>나의 북두칠성</h1><p>기억 조작 주의 · 내 연애사 캐스팅하기</p></div><div class="pbs-map"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${slots}</div><div class="pbs-tray"><p class="pbs-tip">${tip}</p><div class="pbs-row">${cards}</div><div class="pbs-acts">${used.size ? `<button class="pbs-reset" data-star-reset>처음부터 다시</button>` : `<span></span>`}${full ? `<button class="pbs-save" data-star-save>완성! 저장하기 ↓</button>` : `<span class="pbs-count">${used.size} / 7</span>`}</div></div></section>`;
  }

  /* 자리에 넣기: 이미 다른 사람이 있으면 그 사람은 아래 카드 줄로 돌아간다 */
  const starPlace = (id, k) => {
    starLoad();
    const from = star.slots.indexOf(id);
    if (from >= 0) star.slots[from] = null;
    star.slots[k] = id;
    starSave();
    sfx("pick");
  };
  /* 카드를 위로 끌어서 자리에 놓기 (옆으로 밀면 카드 줄 스크롤) */
  let drag = null;
  document.addEventListener("pointerdown", (e) => {
    if (view !== "pg-star") return;
    const c = e.target.closest(".pbs-card");
    if (!c) return;
    drag = { id: +c.dataset.starCard, x: e.clientX, y: e.clientY, el: c, on: false, pid: e.pointerId };
  });
  document.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy)) { drag = null; return; } /* 옆으로 넘기는 중 */
      if (dy > -12 || Math.abs(dy) < Math.abs(dx)) return;
      drag.on = true;
      const g = drag.el.cloneNode(true);
      g.className = "pbs-card pbs-ghost";
      const r = drag.el.getBoundingClientRect();
      drag.ox = e.clientX - r.left; drag.oy = e.clientY - r.top;
      document.body.appendChild(g);
      drag.g = g;
      drag.el.classList.add("dragging");
      document.body.classList.add("pbs-dragging");
      sfx("tick");
    }
    e.preventDefault();
    drag.g.style.transform = `translate(${e.clientX - drag.ox}px,${e.clientY - drag.oy}px) rotate(-4deg) scale(1.08)`;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-star-slot]");
    app.querySelectorAll(".pbs-slot.hover").forEach((x) => x !== hit && x.classList.remove("hover"));
    if (hit) hit.classList.add("hover");
  }, { passive: false });
  const dragEnd = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.on) return;
    d.g.remove();
    document.body.classList.remove("pbs-dragging");
    d.el.classList.remove("dragging");
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.("[data-star-slot]");
    star.dragJust = Date.now();
    if (hit) { starPlace(d.id, +hit.dataset.starSlot); star.sel = null; }
    render();
  };
  document.addEventListener("pointerup", dragEnd);
  document.addEventListener("pointercancel", (e) => { if (drag?.on) dragEnd(e); else drag = null; });

  /* 완성한 북두칠성을 휴대폰 배경화면(1170×2532) 이미지로 만들기 — 위쪽은 잠금화면 시계 자리로 비워 둠 */
  const starImg = (src) => new Promise((res) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  /* mode "img": 소장·공유용(1080×1920, 위에 제목) / "wall": 배경화면용(1170×2532, 위쪽 시계 자리 비움) */
  async function starDraw(mode) {
    try { await Promise.all([document.fonts.load('400 96px "Nanum Brush Script"'), document.fonts.load("italic 900 64px Pretendard"), document.fonts.load("800 40px Pretendard"), document.fonts.load("500 30px Pretendard")]); } catch (e) {}
    const wall = mode === "wall";
    const W = wall ? 1170 : 1080, H = wall ? 2532 : 1920, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#0b0d1c"; g.fillRect(0, 0, W, H);
    const bg = await starImg("./pb-star-bg.webp");
    if (bg) { const sc = Math.max(W / bg.width, H / bg.height), bw = bg.width * sc, bh = bg.height * sc; g.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh); }
    const fade = g.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, "rgba(8,10,25,.2)"); fade.addColorStop(0.7, "rgba(8,10,25,0)"); fade.addColorStop(1, "rgba(8,10,25,.5)");
    g.fillStyle = fade; g.fillRect(0, 0, W, H);
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    const shadow = (c, b) => { g.shadowColor = c; g.shadowBlur = b; };
    if (!wall) {
      shadow("rgba(0,0,0,.6)", 16);
      g.fillStyle = "#fff"; g.font = '400 112px "Nanum Brush Script", cursive'; g.fillText("나의 북두칠성", W / 2, 205);
      g.fillStyle = "rgba(235,233,245,.85)"; g.font = '400 34px Pretendard, "Apple SD Gothic Neo", sans-serif'; g.fillText("기억 조작 주의 · 내 연애사 캐스팅하기", W / 2, 300);
    }
    shadow("transparent", 0);
    const MW = wall ? 1000 : 1000, MH = MW * 400 / 354, MX = (W - MW) / 2;
    const Rr = wall ? 80 : 78, span = 0.8 * MH + 2 * (Rr + 6);
    /* 이미지: 제목 아래(300)와 하단 문구 위(H-170) 사이 정가운데에 별자리를 둔다 */
    const MY = wall ? 1030 : 300 + (H - 170 - 300 - span) / 2 - 0.1 * MH + Rr + 6 - 55;
    const P2 = STAR_PTS.map(([x, y]) => [MX + (x / 100) * MW, MY + (y / 100) * MH]);
    g.strokeStyle = "rgba(217,249,33,.6)"; g.lineWidth = 3; g.setLineDash([9, 12]);
    STAR_LINES.forEach(([a, b]) => { g.beginPath(); g.moveTo(...P2[a]); g.lineTo(...P2[b]); g.stroke(); });
    g.setLineDash([]);
    const R = Rr;
    const pics = await Promise.all(star.slots.map(async (id) => { if (id == null) return null; const v = await Promise.resolve(window.getSharedPhoto?.(id)).catch(() => null); return v?.url ? starImg(v.url) : null; }));
    star.slots.forEach((id, k) => {
      const [x, y] = P2[k];
      g.save(); shadow("rgba(217,249,33,.55)", 40);
      g.beginPath(); g.arc(x, y, R + 6, 0, Math.PI * 2); g.fillStyle = "#d9f921"; g.fill(); g.restore();
      g.save(); g.beginPath(); g.arc(x, y, R, 0, Math.PI * 2); g.clip();
      g.fillStyle = "#1a1c30"; g.fillRect(x - R, y - R, R * 2, R * 2);
      const im = pics[k];
      if (im) { const sc = Math.max((R * 2) / im.width, (R * 2) / im.height), iw = im.width * sc, ih = im.height * sc; g.drawImage(im, x - iw / 2, y - R - (ih - R * 2) * 0.25, iw, ih); }
      g.restore();
      if (wall) {
        /* 배경화면: 이름 없이 영어 한 줄만 (사진 옆 가운데 높이에 맞춰) */
        const en = STAR_EN[k], pos = STAR_LAB[k];
        let tx = x, ty = y + 11, al = "center";
        if (pos === "b") ty = y + R + 46;
        if (pos === "t") ty = y - R - 26;
        if (pos === "r") { tx = x + R + 26; al = "left"; }
        if (pos === "l") { tx = x - R - 26; al = "right"; }
        g.textAlign = al; shadow("rgba(0,0,0,.85)", 12);
        try { g.letterSpacing = "1.5px"; } catch (e) {}
        g.fillStyle = "#d9f921"; g.font = 'italic 700 29px Pretendard, "Pretendard Variable", sans-serif'; g.fillText(en, tx, ty);
        try { g.letterSpacing = "0px"; } catch (e) {}
        shadow("transparent", 0);
        return;
      }
      const nm = id != null ? nameOf(id) : "", lab = STAR_SLOTS[k], pos = STAR_LAB[k];
      let tx = x, ty = y, al = "center";
      if (pos === "b") ty = y + R + 52;
      if (pos === "t") ty = y - R - 62;
      if (pos === "r") { tx = x + R + 22; ty = y - 6; al = "left"; }
      if (pos === "l") { tx = x - R - 22; ty = y - 6; al = "right"; }
      g.textAlign = al; shadow("rgba(0,0,0,.85)", 12);
      g.fillStyle = "#fff"; g.font = '800 40px Pretendard, "Apple SD Gothic Neo", sans-serif'; g.fillText(nm, tx, ty);
      g.fillStyle = "#d9f921"; g.font = '500 30px Pretendard, "Apple SD Gothic Neo", sans-serif'; g.fillText(lab, tx, ty + 42);
      shadow("transparent", 0);
    });
    g.textAlign = "center";
    if (wall) {
      /* 배경화면: 문구 없이 맨 아래 가운데(손전등·카메라 버튼 사이)에 작게 */
      g.fillStyle = "rgba(255,255,255,.4)"; g.font = "600 24px Pretendard, sans-serif"; g.fillText("PLANDER'S BREAK TIME", W / 2, 2410);
    } else {
      const fy = H - 120;
      shadow("rgba(217,249,33,.4)", 20);
      g.fillStyle = "#d9f921"; g.font = 'italic 900 44px Pretendard, "Pretendard Variable", sans-serif'; g.fillText("DELULU IS THE SOLULU", W / 2, fy);
      shadow("transparent", 0);
      g.fillStyle = "rgba(255,255,255,.45)"; g.font = "600 22px Pretendard, sans-serif"; g.fillText("PLANDER'S BREAK TIME", W / 2, fy + 44);
    }
    let url = "", blob = null;
    try { url = cv.toDataURL("image/png"); blob = await new Promise((r) => cv.toBlob(r, "image/png")); } catch (e) {}
    const file = blob ? new File([blob], wall ? "나의북두칠성_배경화면.png" : "나의북두칠성.png", { type: "image/png" }) : null;
    return { url, file };
  }
  async function starWallpaper(mode = "img") {
    starLoad();
    let box = document.querySelector(".pbs-out");
    if (!box) { box = document.createElement("div"); box.className = "pbs-out"; document.body.appendChild(box); }
    const tabs = `<div class="pbs-out-tabs"><button data-star-mode="img" class="${mode === "img" ? "on" : ""}">이미지</button><button data-star-mode="wall" class="${mode === "wall" ? "on" : ""}">배경화면</button></div>`;
    box.innerHTML = `<div class="pbs-out-in">${tabs}<p class="pbs-out-wait">만드는 중…</p></div>`;
    const { url, file } = await starDraw(mode);
    if (!box.isConnected) return;
    const canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
    const note = mode === "wall" ? "위쪽은 잠금화면 시계 자리로 비워 뒀어요" : "친구한테 보내거나 소장하기 좋은 크기예요";
    box.innerHTML = url
      ? `<div class="pbs-out-in">${tabs}<img src="${url}" alt="나의 북두칠성"><p>${note}<br>${canShare ? "아래 버튼 → <b>이미지 저장</b>을 누르면 사진첩에 저장돼요" : "이미지를 <b>길게 눌러</b> 사진첩에 저장하세요"}</p><div class="pbs-out-btns">${canShare ? `<button class="pbs-out-share">사진첩에 저장하기</button>` : `<a class="pbs-out-share" href="${url}" download="${file?.name || "나의북두칠성.png"}">이미지 다운로드</a>`}<button data-star-close>닫기</button></div></div>`
      : `<div class="pbs-out-in">${tabs}<p>이미지를 만들지 못했어요. 화면을 캡처해 주세요.</p><div class="pbs-out-btns"><button data-star-close>닫기</button></div></div>`;
    box.querySelector("button.pbs-out-share")?.addEventListener("click", () => { navigator.share({ files: [file], title: "나의 북두칠성" }).catch(() => {}); });
    box.querySelectorAll("[data-star-mode]").forEach((b) => b.addEventListener("click", () => { if (b.dataset.starMode !== mode) { sfx("tick"); starWallpaper(b.dataset.starMode); } }));
  }
  let starIO = null;
  function starAfter() {
    const hd = document.querySelector("header");
    document.documentElement.style.setProperty("--pbs-top", Math.round(hd ? hd.getBoundingClientRect().bottom : 60) + "px");
    window.scrollTo(0, 0);
    const row = app.querySelector(".pbs-row");
    if (row && star.scroll != null) row.scrollLeft = star.scroll;
    if (row) row.addEventListener("scroll", () => { star.scroll = row.scrollLeft; }, { passive: true });
    const load = (el) => {
      const id = +el.dataset.starPid;
      if (el.dataset.loaded) return;
      el.dataset.loaded = "1";
      Promise.resolve(window.getSharedPhoto?.(id)).then((v) => { if (v?.url) { el.style.backgroundImage = `url("${v.url}")`; el.classList.add("ok"); } else delete el.dataset.loaded; });
    };
    app.querySelectorAll(".pbs-map [data-star-pid]").forEach(load);
    starIO?.disconnect();
    starIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); starIO.unobserve(e.target); } }), { root: row, rootMargin: "0px 400px" });
    app.querySelectorAll(".pbs-row [data-star-pid]").forEach((el) => starIO.observe(el));
  }
  document.addEventListener("click", (e) => {
    if (view !== "pg-star") return;
    const c = e.target.closest("[data-star-card]"), sl = e.target.closest("[data-star-slot]"), rs = e.target.closest("[data-star-reset]");
    if (e.target.closest("[data-star-save]")) { sfx("win"); starWallpaper(); return; }
    if (e.target.closest("[data-star-close]")) { document.querySelector(".pbs-out")?.remove(); return; }
    if (!c && !sl && !rs) return;
    if (star.dragJust && Date.now() - star.dragJust < 400) return;
    starLoad();
    if (c) { const id = +c.dataset.starCard; star.sel = star.sel === id ? null : id; sfx("tick"); }
    if (sl) {
      const k = +sl.dataset.starSlot;
      if (star.sel != null) {
        starPlace(star.sel, k);
        star.sel = null;
      } else if (star.slots[k] != null) { star.slots[k] = null; sfx("tick"); }
      starSave();
    }
    if (rs) {
      pbAsk("배치한 일곱 명을 모두 비우고 처음부터 다시 할까요?", () => { star.slots = Array(7).fill(null); star.sel = null; starSave(); sfx("tick"); render(); }, "처음부터 다시");
      return;
    }
    render();
  });
  /* ---------- 캐릭터 밸런스: 같은 배우가 연기한 두 캐릭터 중 하나 고르기 ---------- */
  /* 캐릭터 밸런스 질문: 술자리 논쟁용 (그린플래그·레드플래그 반반) */
  const ROLE_Q = [
    "결혼해도 연애하는 것 같을 인물은?",
    "다시 태어나도 만나고 싶은 인물은?",
    "명절에 처가 와서 사랑받을 인물은?",
    "친구들 앞에서 자랑하고 싶은 인물은?",
    "우리 엄마가 더 좋아할 인물은?",
    "돈 관리 맡겨도 든든한 인물은?",
    "육아는 이 인물이 더 잘한다",
    "이혼 위기 와도 끝까지 붙잡을 인물은?",
    "아플 때 밤새 간호해 줄 인물은?",
    "기념일 이벤트 끝판왕은 누구?",
    "싸워도 먼저 사과할 인물은?",
    "10년 뒤에 더 멋있을 인물은?",
    "내 꿈을 제일 응원해 줄 인물은?",
    "연애 세포 깨워줄 인물은?",
    "프러포즈 받으면 바로 YES 할 인물은?",
    "같이 늙어가고 싶은 인물은?",
    "집들이에 데려가면 인기 폭발할 인물은?",
    "내 편 확실하게 들어줄 인물은?",
    "설렘 유효기간이 더 긴 인물은?",
    "결혼식 축사 감동 폭발할 인물은?",
    "연애는 좋은데 결혼은 말리고 싶은 인물은?",
    "친구가 사귄다면 뜯어말릴 인물은?",
    "바람피울 확률이 더 높은 인물은?",
    "시어머니 편 들 것 같은 인물은?",
    "내 월급 맡기면 안 될 인물은?",
    "7년 연애하면 먼저 질릴 인물은?",
    "술 마시면 진상 될 것 같은 인물은?",
    "질투로 사고 칠 것 같은 인물은?",
    "여사친이 더 많을 것 같은 인물은?",
    "내가 먼저 차일 것 같은 인물은?",
    "카톡 답장 느려서 속 터질 인물은?",
    "이별 후 SNS로 저격할 것 같은 인물은?",
    "생일 선물 센스 꽝일 것 같은 인물은?",
    "데리고 살기 더 힘든 인물은?",
    "썸까지만 타고 싶은 인물은?",
    "싸우면 3일 동안 연락 안 할 인물은?",
    "남이 보면 부럽고 내가 사귀면 힘든 인물은?",
    "전남친으로 만나면 더 괴로울 인물은?",
    "사귀는 거 비밀로 하고 싶은 인물은?",
    "헤어지자 하면 끝까지 매달릴 인물은?",
  ];
  let ROLE_LIST = null;
  /* 배우 명단: 관리자 페이지에서 저장한 것(PB_ROLE_LINEUP)이 있으면 그것, 없으면 pb-roles.js 기본값 */
  const roleLineup = () => {
    if (Array.isArray(window.PB_ROLE_LINEUP) && window.PB_ROLE_LINEUP.length) return window.PB_ROLE_LINEUP;
    if (Array.isArray(window.PB_ROLE_DEFAULT) && window.PB_ROLE_DEFAULT.length) return window.PB_ROLE_DEFAULT;
    const R = window.PB_ROLES || {}, PK = window.PB_ROLE_PICK || {}, D = window.PB_ROLE_DESC || {};
    return (window.PB_ROLE_ACTORS || []).map((name) => ({ name, chars: (PK[name] || []).map((c) => { const r = (R[name] || []).find((x) => x[1] === c) || ["", c, ""]; const d = D[name + "|" + c] || ["", r[2]]; return { work: r[0], name: c, trait: d[0], desc: d[1] }; }) }));
  };
  const roleList = () => {
    if (ROLE_LIST) return ROLE_LIST;
    const out = [];
    for (const a of roleLineup()) {
      const cs = (a.chars || []).filter((c) => c && c.name);
      if (cs.length < 2) continue;
      const pid = P.findIndex((p) => (p.fullName || p.name) === a.name || p.name === a.name);
      for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) out.push({ name: a.name, pid, A: cs[i], B: cs[j] });
    }
    let h = 20261215;
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
    for (let k = out.length - 1; k > 0; k--) { const r = Math.floor(rnd() * (k + 1)); [out[k], out[r]] = [out[r], out[k]]; }
    /* 같은 배우가 연달아 나오지 않게 */
    for (let k = 1; k < out.length; k++) if (out[k].name === out[k - 1].name) { const m = out.findIndex((x, t) => t > k && x.name !== out[k - 1].name); if (m > 0) [out[k], out[m]] = [out[m], out[k]]; }
    return (ROLE_LIST = out);
  };
  const role = { n: 0, cur: null, key: null, res: null, busy: false, synced: false };
  const roleKey = (m) => ["role", m.name, m.A.name, m.B.name].join("~").replace(/[\/]/g, "_");
  const mix = (h) => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
  const shuffled = (len, seed) => { const arr = Array.from({ length: len }, (_, i) => i); let h = hashStr(seed); for (let i = len - 1; i > 0; i--) { h = mix(h + i); const j = h % (i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  /* 무제한: n번째 판 = (섞인 순서의 대결) + (섞인 순서의 질문). 한 바퀴 돌면 새로 섞어서 계속 */
  function roleAt(n) {
    const L = roleList();
    const order = shuffled(L.length, "role" + Math.floor(n / L.length));
    for (let k = 1; k < order.length; k++) if (L[order[k]].name === L[order[k - 1]].name && k + 1 < order.length) [order[k], order[k + 1]] = [order[k + 1], order[k]];
    const qo = shuffled(ROLE_Q.length, "q" + Math.floor(n / ROLE_Q.length));
    const qi = qo[n % ROLE_Q.length];
    const m = L[order[n % L.length]];
    return { m, q: ROLE_Q[qi], key: roleKey(m) + "~q" + qi };
  }
  async function roleLoad(n) {
    if (!role.synced && window.pbRoleData) {
      role.synced = true;
      Promise.resolve(window.pbRoleData()).then((ch) => { if (ch) { ROLE_LIST = null; if (view === "pg-role" && role.n != null) { role.cur = roleAt(role.n); render(); } } }).catch(() => {});
    }
    if (!roleList().length) return;
    if (n == null) { try { n = +localStorage.getItem("pb-role-n") || 0; } catch (e) { n = 0; } }
    for (let k = 0; k < 300 && localVote("pb-" + roleAt(n).key); k++) n++;
    role.n = n;
    try { localStorage.setItem("pb-role-n", n); } catch (e) {}
    role.cur = roleAt(n);
    const key = (role.key = role.cur.key);
    role.res = { a: 0, b: 0, mine: localVote("pb-" + key), ok: true, pending: true };
    if (view === "pg-role") render();
    const r = await loadVotes(key);
    if (role.key !== key) return;
    if (!r.mine) r.mine = localVote("pb-" + key);
    role.res = mergeVotes(role.res, r);
    if (view === "pg-role") render();
  }
  function rolePage() {
    const L = roleList();
    if (!L.length) return `<section class="pbg pbc"><p class="pbg-empty">캐릭터 자료를 불러오지 못했어요.</p></section>`;
    const cur = role.cur || roleAt(role.n || 0), m = cur.m, A = m.A, B = m.B, r = role.res;
    setTimeout(() => { for (let k = 1; k <= 3; k++) { try { window.pbPrefetchPhoto?.(roleAt((role.n || 0) + k).m.pid); } catch (e) {} } }, 400);
    const q = cur.q;
    const voted = !!(r && r.mine), total = r ? r.a + r.b : 0, pa = total ? Math.round((r.a / total) * 100) : 50, pb = 100 - pa;
    const PH = window.PB_ROLE_PHOTOS || {};
    if (window.pbRolePhoto) for (const k of [m.name + "|" + A.name, m.name + "|" + B.name, "actor|" + m.name]) if (!(k in PH) && !(m.pid >= 0 && k.startsWith("actor|"))) { PH[k] = undefined; window.pbRolePhoto(k).then((u) => { if (u && view === "pg-role") render(); }); }
    const pic = (c) => PH[m.name + "|" + c.name] || c.photo;
    const aPh = PH["actor|" + m.name] || pic(A) || pic(B);
    const actorPic = (cls) => m.pid >= 0 ? (aPh ? photo(m.pid, cls + " pbc-ph-fb").replace(' data-photo=', ` style="background-image:url('${aPh}')" data-photo=`) : photo(m.pid, cls)) : aPh ? `<img class="${cls}" src="${aPh}" alt="">` : `<span class="${cls}"></span>`;
    const desc = (c) => (c.trait ? `<b class="pbc-trait">${esc(c.trait)}</b>` : "") + (c.desc ? `<span class="pbc-desc">${String(c.desc).split(/(?<=\.)\s+/).map((x) => `<span>${esc(x)}</span>`).join("")}</span>` : "") + (c.tags && c.tags.length ? `<i class="pbc-tags">${c.tags.map((t) => `<span>#${esc(String(t).replace(/^#/, ""))}</span>`).join(" ")}</i>` : "");
    const card = (c, side, pct) => `<button class="pbc-card pbc-${side} ${voted ? (r.mine === side ? "mine" : "other") : ""}" data-role="${side}" ${voted || !r ? "disabled" : ""}><div class="pbc-photo">${pic(c) ? `<img src="${pic(c)}" alt="">` : actorPic("pbc-ph-fill")}${pic(c) ? "" : `<i class="pbc-temp">사진 준비 중</i>`}${voted && !r.pending ? `<em class="pbc-pct">${pct}%</em>` : ""}</div><span class="pbc-work">${esc(c.work || "")}</span><b class="pbc-name">${esc(c.name)}</b><p class="pbc-line">${desc(c)}</p></button>`;
    return `<section class="pbg pbc"><div class="pbc-head"><div class="pbc-actor">${actorPic("pbc-ph")}<span><b>${esc(m.pid >= 0 ? nameOf(m.pid) : m.name)}</b>의 캐릭터 밸런스</span></div><h1>${esc(q)}</h1></div><div class="pbc-duo">${card(A, "a", pa)}<span class="pbc-vs">VS</span>${card(B, "b", pb)}</div>${
      voted
        ? `<div class="pbd-bar pbc-bar"><i style="width:${r.pending ? 50 : pa}%"></i></div><p class="pbd-count">${r.pending ? "집계 불러오는 중…" : total ? `총 ${total}명 투표` : "첫 번째 투표예요"}${r.ok || r.pending ? "" : r.slow ? " · 집계가 늦어지고 있어요" : " · 집계 연결 확인 필요"}</p><button class="pbd-next" data-role-next>다음 대결 →</button>`
        : `${r ? "" : `<p class="pbc-hint">불러오는 중…</p>`}`
    }<div class="pbc-foot"><small>CHARACTER MATCH #${(role.n || 0) + 1}</small>${voted ? "" : `<button class="pbc-skip" data-role-next>다른 대결 보기</button>`}</div></section>`;
  }

  /* ---------- 효과음 (기본 꺼짐, 우측 상단 스피커 아이콘) ---------- */
  const SFX = { pick: "pick_heart", round: "round_marimba", final: "final_heartbeat", win: "win_fanfare", yes: "yes_harp3", no: "no_pluckdown", ep: "ep_kalimba", reveal: "reveal_fanfare", vote: "vote_bloop" };
  Object.assign(SFX, { tick: "pick_tick", soft: "ep_softbell" });
  const sfx = (k) => {
    if (pref?.sound && window.pbSound) window.pbSound.play(SFX[k]);
  };
  window.pbSfx = sfx;
  document.addEventListener("click", (e) => { if (e.target.closest("[data-pb],[data-pb-start],[data-pb-resume],[data-role-next],[data-daily-next]")) sfx("tick"); }, true);
  /* DELULU 최종 공개: 승자 사진을 화면 전체 배경(흐리게)으로 + 효과음 */
  (function () {
    let lastWin = null;
    const fire = () => {
      const sec = document.querySelector(".dl-reveal-v2");
      if (!sec) { lastWin = null; document.body.style.removeProperty("--rev-bg"); document.body.style.removeProperty("--rev-on"); return; }
      const img = sec.querySelector(".dl-reveal-card img");
      if (img && img.src) { document.body.style.setProperty("--rev-bg", `url("${img.src}")`); document.body.style.setProperty("--rev-on", "1"); }
      const key = sec.querySelector(".dl-reveal-card h2")?.textContent || "x";
      if (lastWin === key) return;
      lastWin = key;
    };
    new MutationObserver(() => requestAnimationFrame(fire)).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  })();

  beep = () => sfx("pick");
  const sndBtn = document.getElementById("pbSound");
  const sndIcon = () => {
    if (!sndBtn) return;
    const on = !!pref?.sound;
    sndBtn.classList.toggle("on", on);
    sndBtn.setAttribute("aria-label", on ? "효과음 끄기" : "효과음 켜기");
    sndBtn.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4V9Z"/>${on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`;
  };
  sndBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    pref.sound = !pref.sound;
    store(PREF, pref);
    sndIcon();
    if (pref.sound) sfx("pick");
  });
  sndIcon();
  let sfxKey = "";
  const sfxAfterRender = () => {
    let k = "";
    if (view === "clear" && game) k = "clear:" + game.created + ":" + game.rounds.length;
    else if (view === "result" && game) k = "result:" + game.created;
    if (k && k !== sfxKey) {
      if (view === "result") sfx("win");
      else sfx(current().size === 2 ? "final" : "round");
    }
    sfxKey = k || sfxKey;
  };
  let dlPhase = null;
  const dlPeek = () => {
    const d = load("planders-delulu-v1", null);
    return d ? d.phase + ":" + d.ep : null;
  };
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("[data-dl]");
      if (!b) return;
      const act = b.dataset.dl;
      if (act === "yes") sfx("yes");
      if (act === "no") sfx("no");
      if (["reviewpick", "pick3", "pick1", "swapout", "confirm3"].includes(act)) sfx("pick");
      if (act === "unseat" || act === "swapcancel") sfx("tick");
      if (["begin", "intro", "start", "enter"].includes(act)) sfx("soft");
      if (act === "report") sfx("win");
      if (["prev", "back", "pagenext", "pageprev", "exit", "card", "share", "restart"].includes(act)) sfx("tick");
      dlPhase = dlPeek();
      setTimeout(() => {
        const now = dlPeek();
        if (!now || now === dlPhase) return;
        if (now.startsWith("summary")) sfx("ep");
        if (now.startsWith("reveal")) sfx("reveal");
      }, 0);
    },
    true,
  );

  /* ---------- render 확장 ---------- */
  const prevRender = render;
  const roundToast = (text) => {
    document.querySelector(".pb-round-toast")?.remove();
    const t = document.createElement("div");
    t.className = "pb-round-toast";
    t.textContent = text;
    document.body.append(t);
    setTimeout(() => t.remove(), 1500);
  };
  render = function () {
    document.body.classList.remove("gold");
    document.body.dataset.pbView = view;
    const pbTh = game && ["play", "clear", "result"].includes(view) ? themeOf(game) : "";
    if (pbTh === "dating" || pbTh === "marriage") document.body.dataset.pbTheme = pbTh;
    else if (view === "home") document.body.dataset.pbTheme = "home";
    else if (view === "pg-rank" || view === "pg-daily" || view === "pg-role") document.body.dataset.pbTheme = "company";
    else if (view === "pg-star") document.body.dataset.pbTheme = "star";
    else if (String(view).startsWith("pg-")) document.body.dataset.pbTheme = "common";
    else delete document.body.dataset.pbTheme;
    if (view === "clear" && game) {
      /* 라운드 완료 화면 없이 바로 다음 라운드로 (짧은 안내만) */
      const size = current().size;
      game.ack = size;
      view = "play";
      save();
      sfx(size === 2 ? "final" : "round");
      roundToast(size === 2 ? "결승 시작!" : roundName(size) + " 시작!");
    }
    if (view === "result" && game && game.champ !== null) {
      queueMicrotask(() => window.socialStatus?.());
      ++renderToken;
      document.body.dataset.screen = view;
      app.innerHTML = resultView();
      hydrate();
      sfxAfterRender();
      return;
    }
    if (String(view).startsWith("pg-")) {
      ++renderToken;
      document.body.dataset.screen = view;
      app.innerHTML = view === "pg-rank" ? rankPage() : view === "pg-daily" ? dailyPage() : view === "pg-role" ? rolePage() : view === "pg-star" ? starPage() : multiPage();
      hydrate();
      if (view === "pg-star") starAfter();
      return;
    }
    prevRender();
    document.body.classList.remove("gold");
    if (view === "home") {
      const h = app.querySelector(".pb-home-v1");
      if (h && !h.querySelector(".pb-home-links"))
        h.insertAdjacentHTML("beforeend", '<div class="pb-home-links"><button data-home-link="nick">이름 설정하기</button></div>');
    }
    if (view === "play" && game) app.querySelector(".pbplay")?.classList.toggle("pbp-final", current().size === 2);
  };

  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("button,a,summary");
      if (!b) return;
      if (b.dataset.pgRankTheme) {
        Object.assign(pageState.rank, { theme: b.dataset.pgRankTheme, page: 1 });
        render();
      } else if (b.dataset.pgRankMetric) {
        Object.assign(pageState.rank, { metric: b.dataset.pgRankMetric, page: 1 });
        render();
      } else if (b.hasAttribute("data-pg-rank-all")) {
        pageState.rank.all = true;
        render();
      } else if (b.dataset.pgRankPage) {
        pageState.rank.page += +b.dataset.pgRankPage;
        render();
        window.scrollTo(0, 0);
      } else if (b.hasAttribute("data-role-next")) {
        roleLoad((role.n || 0) + 1).then(() => window.scrollTo(0, 0));
        window.scrollTo(0, 0);
      } else if (b.dataset.role && !role.busy && role.res && !role.res.mine) {
        const side = b.dataset.role;
        role.busy = true;
        role.res.mine = side;
        role.res[side]++;
        sfx("vote");
        try { localStorage.setItem("pb-" + role.key, side); } catch (e) {}
        render();
        Promise.resolve(window.pbDaily?.vote(role.key, side))
          .catch(() => pbNotice("투표가 서버에 저장되지 않았어요. 잠시 후 다시 시도해 주세요."))
          .finally(() => (role.busy = false));
      } else if (b.hasAttribute("data-daily-next")) {
        let n = (daily.n || 0) + 1;
        for (let k = 0; k < 300 && localVote("pb-daily-" + today() + "~" + n); k++) n++;
        dailyLoad(n).then(() => window.scrollTo(0, 0));
        window.scrollTo(0, 0);
      } else if (b.dataset.daily && !daily.busy && daily.res && !daily.res.mine) {
        const side = b.dataset.daily;
        daily.busy = true;
        daily.res.mine = side;
        daily.res[side]++;
        sfx("vote");
        try {
          localStorage.setItem("pb-daily-" + daily.day, side);
        } catch (e) {}
        render();
        Promise.resolve(window.pbDaily?.vote(daily.day, side))
          .catch(() => pbNotice("투표가 서버에 저장되지 않았어요. 잠시 후 다시 시도해 주세요."))
          .finally(() => (daily.busy = false));
      } else if (b.dataset.homeLink === "nick") {
        window.socialJoin?.();
      } else if (b.dataset.homeLink === "settings") {
        settings();
      } else if (b.dataset.pgGo === "home") {
        view = "home";
        render();
        window.scrollTo(0, 0);
      } else if (b.id === "pbShareText" && game) {
        const t = `PLANDER'S BREAK TIME\n${THEMES[themeOf(game)].title} 월드컵 우승: ${P[game.champ].name}\n나의 이상형 유형: ${analyse(game).title}`;
        if (navigator.share) navigator.share({ title: "나의 이상형 월드컵 결과", text: t }).catch(() => {});
        else
          navigator.clipboard?.writeText(t).then(
            () => pbNotice("결과를 복사했어요. 메신저에 붙여넣기 하세요."),
            () => pbNotice(t),
          );
      } else if (b.id === "pbMultiCard") {
        const ids = MV.map(({ k }) => mvPick(k));
        window.pbLongCard(ids, app.querySelector(".pbm-story")?.innerHTML || "");
      }
    },
    true,
  );
  document.addEventListener("input", (e) => {
    if (e.target.id === "pgRankSearch") {
      const pos = e.target.selectionStart;
      Object.assign(pageState.rank, { q: e.target.value, page: 1 });
      render();
      const el = document.getElementById("pgRankSearch");
      el?.focus();
      try {
        el?.setSelectionRange(pos, pos);
      } catch (x) {}
    }
  });
  // 메뉴의 "홈" 버튼이 페이지에서도 동작하도록
  document.addEventListener(
    "click",
    (e) => {
      const b = e.target.closest("#homeBtn,#pbBack,#pbBrand");
      if (b && String(view).startsWith("pg-")) {
        view = "home";
        render();
        window.scrollTo(0, 0);
        e.stopImmediatePropagation();
      }
    },
    true,
  );

  /* ---------- 결과 카드 이미지 (9:16) ---------- */
  async function loadImg(id) {
    try {
      const it = await findPhoto(P[id]);
      if (!it?.url) return null;
      const im = new Image();
      im.crossOrigin = "anonymous";
      await new Promise((ok, no) => {
        const t = setTimeout(no, 5000);
        im.onload = () => (clearTimeout(t), ok());
        im.onerror = () => (clearTimeout(t), no());
        im.src = it.url;
      });
      return im;
    } catch (e) {
      return null;
    }
  }
  function cover(ctx, im, x, y, w, h, r = 28) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = "#222";
    ctx.fillRect(x, y, w, h);
    if (im) {
      const s = Math.max(w / im.width, h / im.height),
        sw = w / s,
        sh = h / s;
      ctx.drawImage(im, (im.width - sw) / 2, Math.max(0, (im.height - sh) * 0.25), sw, sh, x, y, w, h);
    }
    ctx.restore();
  }
  function wrapText(ctx, text, x, y, maxW, lh) {
    let line = "",
      lines = [];
    for (const ch of String(text)) {
      if (ch === "\n") {
        lines.push(line);
        line = "";
        continue;
      }
      if (ctx.measureText(line + ch).width > maxW) {
        lines.push(line);
        line = ch;
      } else line += ch;
    }
    if (line) lines.push(line);
    lines.slice(0, 6).forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return Math.min(lines.length, 6) * lh;
  }
  const F = (w, s) => `${w} ${s}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", sans-serif`;
  window.pbCard = async (o) => {
    LIME = getComputedStyle(document.body).getPropertyValue("--lime").trim() || "#d9f22a";
    const BG = getComputedStyle(document.body).getPropertyValue("--pb-bg").trim() || "#0d0d0d";
    try {
      await document.fonts?.ready;
    } catch (e) {}
    const W = 1080,
      H = 1920,
      c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d");
    ctx.fillStyle = o.kind === "worldcup" ? BG : "#0d0d0d";
    ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, 700, 50, W / 2, 700, 900);
    g.addColorStop(0, LIME + "2e");
    g.addColorStop(1, LIME + "00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = LIME;
    ctx.font = F(900, 40);
    ctx.fillText("PLANDER'S  BREAK TIME", W / 2, 120);
    if (o.kind === "multi") {
      ctx.fillStyle = "#fff";
      ctx.font = F(900, 92);
      ctx.fillText("MY MULTIVERSE", W / 2, 260);
      const labels = ["BOYFRIEND", "HUSBAND", "DELULU"];
      const ims = await Promise.all(o.trio.map((id) => (id == null ? null : loadImg(id))));
      o.trio.forEach((id, i) => {
        const x = 60 + i * 330,
          y = 360;
        ctx.fillStyle = LIME;
        ctx.font = F(800, 34);
        ctx.fillText(labels[i], x + 150, y);
        ctx.strokeStyle = LIME;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(x, y + 30, 300, 420, 26);
        ctx.stroke();
        cover(ctx, ims[i], x + 6, y + 36, 288, 408, 22);
        ctx.fillStyle = "#fff";
        ctx.font = F(900, 46);
        ctx.fillText(id == null ? "?" : P[id].name.split("(")[0], x + 150, y + 530, 290);
      });
      ctx.fillStyle = "#eee";
      ctx.font = F(500, 42);
      wrapText(ctx, o.comment, W / 2, 1060, 920, 64);
    } else {
      const id = o.kind === "delulu" ? o.winner : game.champ;
      const th = o.kind === "delulu" ? null : themeOf(game);
      const d = o.kind === "delulu" ? null : analyse(game);
      ctx.fillStyle = "#fff";
      ctx.font = F(900, 78);
      ctx.fillText(o.kind === "delulu" ? "DELULU IS THE SOLULU" : "최종 1인 결정!", W / 2, 250, 980);
      ctx.fillStyle = "#cfcfcf";
      ctx.font = F(500, 38);
      ctx.fillText(o.kind === "delulu" ? "256명 중 나의 단 한 사람" : `나의 ${th === "marriage" ? "결혼" : "연애"} 이상형 월드컵 우승자`, W / 2, 320);
      const im = await loadImg(id);
      ctx.save();
      ctx.shadowColor = LIME + "b3";
      ctx.shadowBlur = 60;
      ctx.fillStyle = LIME;
      ctx.beginPath();
      ctx.roundRect(210, 390, 660, 820, 40);
      ctx.fill();
      ctx.restore();
      cover(ctx, im, 222, 402, 636, 796, 32);
      ctx.fillStyle = LIME;
      ctx.beginPath();
      ctx.roundRect(W / 2 - 200, 1170, 400, 76, 38);
      ctx.fill();
      ctx.fillStyle = "#111";
      ctx.font = F(900, 40);
      ctx.fillText(o.kind === "delulu" ? "MY ONE & ONLY" : "FINAL WINNER", W / 2, 1222);
      ctx.fillStyle = "#fff";
      ctx.font = F(900, 104);
      ctx.fillText(P[id].name.split("(")[0], W / 2, 1370, 980);
      ctx.fillStyle = LIME;
      ctx.font = F(800, 50);
      ctx.fillText(o.kind === "delulu" ? o.title : d.title, W / 2, 1455, 980);
      if (o.kind === "delulu") {
        ctx.fillStyle = "#bbb";
        ctx.font = F(500, 34);
        ctx.fillText(o.lines.map((l) => l[1]).join("  →  "), W / 2, 1530, 980);
        ctx.fillStyle = "#eee";
        ctx.font = F(500, 36);
        wrapText(ctx, o.comment, W / 2, 1610, 900, 54);
      } else {
        d.axes.slice(0, 4).forEach((v, i) => {
          const n = v.left + v.right,
            p = n ? Math.round((v.left / n) * 100) : 50,
            y = 1540 + i * 68;
          ctx.font = F(600, 32);
          ctx.fillStyle = "#eee";
          ctx.textAlign = "left";
          ctx.fillText(`${AXES[i].l} ${p}%`, 120, y);
          ctx.textAlign = "right";
          ctx.fillText(`${100 - p}% ${AXES[i].r}`, 960, y);
          ctx.fillStyle = "#333";
          ctx.fillRect(390, y - 22, 300, 16);
          ctx.fillStyle = LIME;
          ctx.fillRect(390, y - 22, 3 * p, 16);
          ctx.textAlign = "center";
        });
      }
    }
    ctx.fillStyle = "#888";
    ctx.font = F(500, 28);
    ctx.fillText("재미로 보는 결과예요 · IT'S OKAY TO BE DELULU.", W / 2, 1870);
    c.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "breaktime-" + (o.kind || "result") + ".png", { type: "image/png" });
      try {
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: "PLANDER'S BREAK TIME" });
          return;
        }
      } catch (e) {
        if (e.name === "AbortError") return;
      }
      const url = URL.createObjectURL(blob);
      modal.classList.remove("pb-welcome-modal");
      modal.classList.add("pb-card-modal");
      modal.innerHTML = `<button class="pb-card-x" data-close aria-label="닫기">×</button><img class="pb-card-img" src="${url}" alt="결과 카드"><p class="pb-card-tip">이미지를 길게 누르면 사진에 저장할 수 있어요.</p><a class="pb-card-dl" href="${url}" download="${file.name}">PNG로 내려받기</a>`;
      if (!modal.open) modal.showModal();
    }, "image/png");
  };

  /* 최종 선택 캐러셀: 처음엔 가운데 카드, 고른 뒤엔 고른 카드가 가운데 오도록 */
  new MutationObserver(() => {
    const fan = document.querySelector(".dl-final-v3 .dl-fan");
    if (!fan || fan.dataset.centered) return;
    fan.dataset.centered = "1";
    const target = fan.querySelector(".dl-on") || fan.querySelector(".dl-fan-1");
    if (target) requestAnimationFrame(() => (fan.scrollLeft = target.offsetLeft - (fan.clientWidth - target.offsetWidth) / 2));
  }).observe(document.getElementById("app") || document.body, { childList: true, subtree: true });
  /* ---------- 나의 멀티버스: 종합 + 연애·결혼·델룰루 결과를 이어 붙인 긴 이미지 ---------- */
  window.pbLongCard = async (trio, storyHTML) => {
    try { await document.fonts?.ready; await document.fonts?.load('40px "Nanum Brush Script"'); } catch (e) {}
    const W = 1080, MAXH = 12000, PAD = 80;
    const c = document.createElement("canvas");
    c.width = W; c.height = MAXH;
    const ctx = c.getContext("2d");
    const FI = (w, s) => `italic ${w} ${s}px "Pretendard Variable", Pretendard, "Apple SD Gothic Neo", sans-serif`;
    const BR = (s) => `400 ${s}px "Nanum Brush Script", cursive`;
    const nm = (id) => (id == null ? "?" : String(P[id].name).replace(/\s*\([^)]*\)/g, "").trim());
    const words = (t) => String(t).split(/(\s+)/);
    const wrap = (t, maxW) => {
      const out = []; let line = "";
      for (const w of words(t)) {
        if (line && ctx.measureText(line + w).width > maxW && w.trim()) { out.push(line.trim()); line = w.trimStart(); }
        else line += w;
      }
      if (line.trim()) out.push(line.trim());
      return out;
    };
    const para = (t, x, y, maxW, lh, align = "center") => {
      ctx.textAlign = align;
      const ls = wrap(t, maxW);
      ls.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
      return ls.length * lh;
    };
    const rr = (x, y, w, h, r, fill, stroke, lw = 4) => {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    };
    const band = (y, h, color) => { ctx.fillStyle = color; ctx.fillRect(0, y, W, h); };
    const ims = {};
    const need = new Set(trio.filter((x) => x != null));
    const dl = window.pbDeluluReport?.();
    if (dl) [dl.winner, ...dl.three].forEach((i) => need.add(i));
    try { await document.fonts?.load('96px "Nanum Brush Script"', "DELULU" + [...need].map((i) => P[i]?.name || "").join("")); } catch (e) {}
    await Promise.all([...need].map(async (id) => (ims[id] = await loadImg(id))));
    let y = 0;

    /* 한 장으로 합친 나의 멀티버스 */
    const TEAL = "#14474b", TEAL2 = "#0f3a3d", LIMEH = "#bef202", DATE_C = "#bdd7de", WED_C = "#c9d77e", DL_C = "#d9f921";
    band(0, MAXH, TEAL);
    const bx = PAD, bw = W - PAD * 2;
    y += 110;
    ctx.textAlign = "center"; ctx.fillStyle = LIMEH; ctx.font = F(800, 34);
    ctx.fillText("PLANDER'S  BREAK TIME", W / 2, y);
    y += 120; ctx.fillStyle = "#fff"; ctx.font = FI(900, 104);
    ctx.fillText("MY MULTIVERSE", W / 2, y);
    y += 90;
    // 세 사람
    const labels = ["BOYFRIEND", "HUSBAND", "DELULU"], cols = [DATE_C, WED_C, DL_C], cw = 292, ch = 390, gap = 32, x0 = (W - cw * 3 - gap * 2) / 2;
    trio.forEach((id, i) => {
      const x = x0 + i * (cw + gap);
      ctx.textAlign = "center"; ctx.fillStyle = cols[i]; ctx.font = F(800, 28);
      ctx.fillText(labels[i], x + cw / 2, y + 28);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
      rr(x - 5, y + 47, cw + 10, ch + 10, 30, cols[i]); ctx.restore();
      cover(ctx, ims[id], x, y + 52, cw, ch, 26);
      ctx.fillStyle = "#fff"; ctx.font = F(800, 44);
      ctx.fillText(nm(id), x + cw / 2, y + 52 + ch + 66, cw + 20);
    });
    y += 52 + ch + 150;
    // 스토리
    for (const ln of String(storyHTML).split(/<br\s*\/?>/i)) {
      const segs = ln.split(/(<b>.*?<\/b>)/).filter(Boolean).map((t) => ({ b: /^<b>/.test(t), t: t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&") }));
      const widths = segs.map((sg) => { ctx.font = F(sg.b ? 800 : 500, 40); return ctx.measureText(sg.t).width; });
      let x = W / 2 - widths.reduce((a, b) => a + b, 0) / 2;
      ctx.textAlign = "left";
      segs.forEach((sg, i) => { ctx.font = F(sg.b ? 800 : 500, 40); ctx.fillStyle = sg.b ? LIMEH : "#f2f5ee"; ctx.fillText(sg.t, x, y); x += widths[i]; });
      y += 64;
    }
    y += 60;

    // 타입 요약: 연애 / 결혼 / 이상형
    const recs = ["dating", "marriage"].map((k) => (typeof latestTheme === "function" ? latestTheme(k) : null));
    const dnaOf = (r) => (r && r.dna) || null;

    // 최종 분석: 세 결과를 합친 결론
    {
      const [bf, hb, dlw] = trio, dA = dnaOf(recs[0]), dB = dnaOf(recs[1]);
      const pct = (v) => { const n = v ? v.left + v.right : 0; return n ? Math.round((v.left / n) * 100) : null; };
      let gapMax = 0, gi = -1;
      if (dA && dB) AXES.forEach((_, i) => { const p = pct(dA.axes[i]), q = pct(dB.axes[i]); if (p != null && q != null && Math.abs(p - q) > gapMax) { gapMax = Math.abs(p - q); gi = i; } });
      let verdict;
      if (bf != null && bf === hb && hb === dlw) verdict = "일편단심 원픽러";
      else if (bf != null && bf === hb) verdict = "연애가 곧 결혼인 직진러";
      else if (dlw != null && dlw === bf) verdict = "첫사랑 못 잊는 로맨티스트";
      else if (dlw != null && dlw === hb) verdict = "꿈을 현실로 만든 승리자";
      else if (dA && dB && AXES.every((_, i) => { const p = pct(dA.axes[i]), q = pct(dB.axes[i]); return p == null || q == null || (p >= 50) === (q >= 50); })) verdict = "취향 한결같은 멀티버스 탐험가";
      else verdict = "설렘과 안정을 따로 챙기는 현실 로맨티스트";
      const parts = [];
      if (dA && dB) parts.push(`연애할 땐 '${dA.title}', 결혼할 땐 '${dB.title}'.`);
      else if (dA) parts.push(`연애할 땐 '${dA.title}'.`);
      else if (dB) parts.push(`결혼할 땐 '${dB.title}'.`);
      if (gi >= 0) {
        const side = (p) => (p >= 50 ? AXES[gi].l : AXES[gi].r), p = pct(dA.axes[gi]), q = pct(dB.axes[gi]);
        parts.push(side(p) === side(q) ? `어떤 세계에서든 ${side(p)} 쪽으로 마음이 기울어요.` : `설렐 땐 ${side(p)}에 끌리지만, 평생을 생각하면 ${side(q)}${((c) => c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0)(side(q).charCodeAt(side(q).length - 1)) ? "을" : "를"} 찾아요.`);
      }
      if (dl) {
        const top = dl.dna.slice().sort((a, b) => b[1] - a[1])[0];
        parts.push(`그리고 마음속엔 늘 '${dl.type}'${top ? ` · ${top[0].replace(" 지수", "")} ${Math.round(top[1])}%` : ""}.`);
      }
      ctx.font = F(500, 32);
      const body = wrap(parts.join(" "), bw - 100);
      const h = 230 + body.length * 50;
      ctx.save(); ctx.shadowColor = "rgba(190,242,2,.25)"; ctx.shadowBlur = 40;
      rr(bx, y, bw, h, 34, "#0b2b2e", LIMEH, 3); ctx.restore();
      ctx.textAlign = "center"; ctx.fillStyle = LIMEH; ctx.font = FI(800, 30);
      ctx.fillText("FINAL ANALYSIS", W / 2, y + 70);
      ctx.fillStyle = "#fff"; ctx.font = F(900, 54);
      ctx.fillText(verdict, W / 2, y + 150, bw - 60);
      ctx.font = F(500, 32); ctx.fillStyle = "rgba(255,255,255,.85)";
      body.forEach((l, k) => ctx.fillText(l, W / 2, y + 220 + k * 50));
      y += h + 80;
    }
    const rows = [];
    if (dnaOf(recs[0])) rows.push(["연애할 땐", dnaOf(recs[0]).title, dnaOf(recs[0]).description || "", DATE_C]);
    if (dnaOf(recs[1])) rows.push(["결혼할 땐", dnaOf(recs[1]).title, dnaOf(recs[1]).description || "", WED_C]);
    if (dl) rows.push(["내 마음속 이상형은", dl.type, dl.insight[0] || "", DL_C]);
    if (rows.length) {
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = FI(900, 52);
      ctx.fillText("MY LOVE TYPE", W / 2, y); y += 50;
      for (const [lab, title, desc, col] of rows) {
        ctx.font = F(500, 30);
        const dl2 = wrap(desc, bw - 80);
        const h = 150 + dl2.length * 44;
        rr(bx, y, bw, h, 30, TEAL2, "rgba(255,255,255,.12)", 2);
        ctx.textAlign = "left"; ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = F(600, 30);
        ctx.fillText(lab, bx + 40, y + 62);
        ctx.font = F(900, 44); ctx.fillStyle = col;
        ctx.fillText(title, bx + 40, y + 118, bw - 80);
        ctx.font = F(500, 30); ctx.fillStyle = "rgba(255,255,255,.82)";
        dl2.forEach((l, k) => ctx.fillText(l, bx + 40, y + 166 + k * 44));
        y += h + 24;
      }
      y += 40;
    }

    // 취향 DNA 비교: 연애 vs 결혼
    const da = dnaOf(recs[0])?.axes, ma = dnaOf(recs[1])?.axes;
    if (da || ma) {
      const pct = (v) => { const n = v ? v.left + v.right : 0; return n ? Math.round((v.left / n) * 100) : null; };
      const axN = AXES.length;
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = FI(900, 52);
      ctx.fillText("TASTE DNA", W / 2, y); y += 54;
      // 한 줄 인사이트: 연애와 결혼에서 가장 다른 축
      if (da && ma) {
        let best = -1, bi = -1;
        for (let i = 0; i < axN; i++) { const a = pct(da[i]), b = pct(ma[i]); if (a == null || b == null) continue; const dd = Math.abs(a - b); if (dd > best) { best = dd; bi = i; } }
        if (bi >= 0) {
          const a = pct(da[bi]), b = pct(ma[bi]), side = (p) => (p >= 50 ? AXES[bi].l : AXES[bi].r);
          const line = side(a) === side(b) ? `연애도 결혼도 결국 ${side(a)}! 취향이 한결같아요.` : `연애할 땐 ${side(a)}, 결혼할 땐 ${side(b)}!`;
          ctx.font = F(800, 36); ctx.fillStyle = LIMEH; ctx.fillText(line, W / 2, y); y += 40;
        }
      }
      // 범례
      y += 30; ctx.font = F(600, 26); ctx.textAlign = "left";
      const leg = [[DATE_C, "연애"], [WED_C, "결혼"]].filter((_, i) => (i ? ma : da));
      let lx = W / 2 - leg.length * 80;
      leg.forEach(([c2, t]) => { rr(lx, y - 20, 36, 14, 7, c2); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fillText(t, lx + 46, y - 6); lx += 160; });
      y += 30;
      const h = 60 + axN * 104;
      rr(bx, y, bw, h, 30, TEAL2, "rgba(255,255,255,.12)", 2);
      for (let i = 0; i < axN; i++) {
        const yy = y + 70 + i * 104;
        ctx.font = F(700, 30); ctx.fillStyle = "#fff";
        ctx.textAlign = "left"; ctx.fillText(AXES[i].l, bx + 40, yy);
        ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillText(AXES[i].r, bx + bw - 40, yy);
        [[da, DATE_C, 18], [ma, WED_C, 42]].forEach(([ax, c2, off]) => {
          if (!ax) return;
          const p = pct(ax[i]) ?? 50;
          rr(bx + 40, yy + off - 4, bw - 80, 12, 6, "rgba(255,255,255,.12)");
          rr(bx + 40, yy + off - 4, Math.max(12, (bw - 80) * p / 100), 12, 6, c2);
        });
      }
      y += h + 60;
    }

    // 델룰루 러브 DNA + 키워드
    if (dl) {
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = FI(900, 52);
      ctx.fillText("DELULU DNA", W / 2, y); y += 40;
      const n = dl.dna.length, cw2 = (bw - (n - 1) * 20) / n;
      dl.dna.forEach(([lab, v], i) => {
        const x = bx + i * (cw2 + 20);
        rr(x, y, cw2, 190, 30, TEAL2, "rgba(255,255,255,.12)", 2);
        ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = F(600, 28);
        ctx.fillText(lab, x + cw2 / 2, y + 66);
        ctx.fillStyle = DL_C; ctx.font = F(900, 64);
        ctx.fillText(Math.round(v) + "%", x + cw2 / 2, y + 150);
      });
      y += 190 + 40;
      if (false) {
        ctx.font = F(800, 30);
        const ws = dl.keywords.map((k) => ctx.measureText("#" + k).width + 48);
        let kx = W / 2 - (ws.reduce((a, b) => a + b, 0) + (ws.length - 1) * 16) / 2;
        dl.keywords.forEach((k, i) => { rr(kx, y, ws[i], 60, 30, DL_C); ctx.fillStyle = "#121633"; ctx.textAlign = "left"; ctx.fillText("#" + k, kx + 24, y + 41); kx += ws[i] + 16; });
        y += 60 + 40;
      }
      y += 20;
    }

    /* 푸터 */
    band(y, 160, "#0f3a3d");
    ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = F(500, 26);
    ctx.fillText("재미로 보는 결과예요 · IT'S OKAY TO BE DELULU.", W / 2, y + 90);
    y += 160;

    const out = document.createElement("canvas");
    out.width = W; out.height = Math.min(y, MAXH);
    out.getContext("2d").drawImage(c, 0, 0);
    out.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], "breaktime-my-multiverse.png", { type: "image/png" });
      try {
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: "PLANDER'S BREAK TIME" }); return; }
      } catch (e) { if (e.name === "AbortError") return; }
      const url = URL.createObjectURL(blob);
      modal.classList.remove("pb-welcome-modal");
      modal.classList.add("pb-card-modal");
      modal.innerHTML = `<button class="pb-card-x" data-close aria-label="닫기">×</button><img class="pb-card-img" src="${url}" alt="나의 멀티버스"><p class="pb-card-tip">이미지를 길게 누르면 사진에 저장할 수 있어요</p>`;
      if (!modal.open) modal.showModal();
    }, "image/png");
  };
  // 기존 "결과 카드 저장" 버튼(#shareResult)을 새 카드로 연결
  shareResult = () => window.pbCard({ kind: "worldcup" });
  render();
}

/* MY MULTIVERSE 기록 → 해당 테마의 '가장 최근 완료' 결과 화면 (진행 중 게임은 건드리지 않음) */
(function () {
  function fromArchive(a) {
    const st = a.stages || [];
    const rounds = st.map((x, r) => {
      const ids = x.ids, matches = [], wins = [];
      const nxt = new Set(r + 1 < st.length ? st[r + 1].ids : [a.champ]);
      for (let i = 0; i < ids.length; i += 2) {
        matches.push({ a: ids[i], b: ids[i + 1] });
        wins.push(nxt.has(ids[i]) ? ids[i] : ids[i + 1]);
      }
      return { size: x.size, matches, wins };
    });
    return { v: 1, theme: a.theme, rounds, champ: a.champ, created: a.created, _archived: true, _dna: a.dna && a.dna.axes ? a.dna : null };
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pb-result]");
    if (!b) return;
    e.stopPropagation();
    const k = b.dataset.pbResult, s = slots[k], a = latestTheme(k);
    if (s && s.champ != null && (!a || s.created === a.created)) {
      selectedTheme = k; game = s; store(KEY, game);
    } else if (a) {
      selectedTheme = k; game = fromArchive(a);
    } else return;
    view = "result"; render(); window.scrollTo(0, 0);
  }, true);
})();

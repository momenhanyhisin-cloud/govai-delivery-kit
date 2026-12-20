/* GovAI Delivery Kit — local-first browser logic. No network requests. */
(function () {
  "use strict";

  const DATA_FILES = ["sources", "controls", "levers", "risks", "domains", "cases"];

  function showDataError(message) {
    document.body.innerHTML = "<main class='wrap'><h1>Data could not be loaded</h1>" +
      "<p>" + message + "</p>" +
      "<p>From the repository root, run <code>python3 -m http.server 8000</code> and open " +
      "<code>http://localhost:8000/web/</code>. Alternatively run " +
      "<code>python3 tools/build_web_data.py</code> and open <code>web/index.html</code> directly.</p></main>";
  }

  function start(D) {
  const byId = (items) => Object.fromEntries(items.map((x) => [x.id, x]));
  const controls = byId(D.controls.controls);
  const levers = byId(D.levers.levers);
  const sources = byId(D.sources.sources);

  const state = {
    scores: {},
    evidence: {},
    report: "",
  };

  try {
    const saved = JSON.parse(localStorage.getItem("govai-kit-v0.1") || "null");
    if (saved) {
      state.scores = saved.scores || {};
      state.evidence = saved.evidence || {};
    }
  } catch (_) { /* storage is optional */ }

  function save() {
    try {
      localStorage.setItem("govai-kit-v0.1", JSON.stringify({
        scores: state.scores,
        evidence: state.evidence,
      }));
    } catch (_) { /* private mode may block storage */ }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ---------- Tabs ---------- */
  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("is-active"));
      document.querySelectorAll(".panel").forEach((p) => {
        p.classList.remove("is-active");
        p.hidden = true;
      });
      button.classList.add("is-active");
      const panel = document.getElementById(button.dataset.tab);
      panel.hidden = false;
      panel.classList.add("is-active");
    });
  });

  /* ---------- Assessment ---------- */
  const domainList = document.getElementById("domain-list");

  function renderDomains() {
    domainList.innerHTML = "";
    D.domains.domains.forEach((domain, index) => {
      const card = el("article", "domain-card");
      card.appendChild(el("h3", null, `${index + 1}. ${domain.name}`));
      card.appendChild(el("p", "domain-question", domain.question));

      const scale = el("div", "scale");
      domain.levels.forEach((description, value) => {
        const label = el("label");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = domain.id;
        input.value = String(value);
        input.checked = state.scores[domain.id] === value;
        input.addEventListener("change", () => {
          state.scores[domain.id] = value;
          save();
          updateResult();
        });
        const text = el("span");
        text.appendChild(el("span", "level-num", `${value} — `));
        text.appendChild(document.createTextNode(description));
        label.append(input, text);
        scale.appendChild(label);
      });
      card.appendChild(scale);

      const evidence = document.createElement("textarea");
      evidence.className = "evidence-input";
      evidence.placeholder = "Optional: evidence, owner, metric, or gap (stored only in this browser).";
      evidence.value = state.evidence[domain.id] || "";
      evidence.addEventListener("input", () => {
        state.evidence[domain.id] = evidence.value;
        save();
      });
      card.appendChild(evidence);

      const meta = el("p", "small");
      const cNames = domain.control_ids.map((id) => controls[id]?.name).filter(Boolean).join("; ");
      const lNames = domain.lever_ids.map((id) => levers[id]?.name).filter(Boolean).join("; ");
      meta.textContent = `Linked controls: ${cNames}. Leadership practices: ${lNames}.`;
      card.appendChild(meta);

      domainList.appendChild(card);
    });
  }

  function aggregate(ids, lookup) {
    const counts = new Map();
    ids.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({ item: lookup[id], count }))
      .filter((x) => x.item);
  }

  function bandFor(avg, answered) {
    if (!answered) return { label: "Not started", cls: "" };
    if (avg < 1.25) return { label: "Reactive / ad hoc", cls: "low" };
    if (avg < 2.25) return { label: "Developing / documented but uneven", cls: "mid" };
    return { label: "Adaptive / feedback-driven", cls: "high" };
  }

  function updateResult() {
    const domains = D.domains.domains;
    const answered = domains.filter((d) => Number.isInteger(state.scores[d.id]));
    const sum = answered.reduce((acc, d) => acc + state.scores[d.id], 0);
    const avg = answered.length ? sum / answered.length : null;

    const scoreNode = document.getElementById("score");
    const bandNode = document.getElementById("band");
    const out = document.getElementById("priority-output");

    scoreNode.textContent = answered.length ? `${sum}/${answered.length * 3} (avg ${avg.toFixed(2)})` : "Not started";
    const band = bandFor(avg, answered.length);
    bandNode.textContent = band.label;
    bandNode.className = `band ${band.cls}`;

    const weak = answered.filter((d) => state.scores[d.id] <= 1);
    if (!answered.length) {
      out.innerHTML = "<p>Answer at least one domain to see suggested controls and leadership practices.</p>";
      state.report = "";
      return;
    }

    const focus = weak.length ? weak : answered.slice().sort((a, b) => state.scores[a.id] - state.scores[b.id]).slice(0, 3);
    const controlIds = focus.flatMap((d) => d.control_ids);
    const leverIds = focus.flatMap((d) => d.lever_ids);
    const cRecs = aggregate(controlIds, controls);
    const lRecs = aggregate(leverIds, levers);

    out.innerHTML = "";
    out.appendChild(el("p", null, weak.length
      ? `Priority domains (score 0–1): ${weak.map((d) => d.name).join("; ")}.`
      : "No domain is currently at the lowest levels. The lowest-scoring answered domains are used for improvement ideas."));

    out.appendChild(el("h4", null, "Suggested controls to inspect"));
    const cList = el("ul");
    cRecs.slice(0, 6).forEach(({ item, count }) => {
      cList.appendChild(el("li", null, `${item.name} — ${item.description} (linked ${count}×)`));
    });
    out.appendChild(cList);

    out.appendChild(el("h4", null, "Leadership practices"));
    const lList = el("ul");
    lRecs.slice(0, 5).forEach(({ item, count }) => {
      lList.appendChild(el("li", null, `${item.name} — ${item.description} (linked ${count}×)`));
    });
    out.appendChild(lList);

    state.report = buildReport({ answered, sum, avg, band, focus, cRecs, lRecs });
  }

  function buildReport({ answered, sum, avg, band, focus, cRecs, lRecs }) {
    const date = new Date().toISOString().slice(0, 10);
    const lines = [];
    lines.push("# GovAI Delivery Kit — maturity reflection report");
    lines.push("");
    lines.push(`Date: ${date}`);
    lines.push(`Score: ${sum}/${answered.length * 3} (average ${avg.toFixed(2)}/3)`);
    lines.push(`Indicative band: ${band.label}`);
    lines.push("");
    lines.push("## Domain responses");
    D.domains.domains.forEach((d) => {
      const score = state.scores[d.id];
      if (!Number.isInteger(score)) return;
      lines.push("");
      lines.push(`### ${d.name}: ${score}/3`);
      lines.push(d.levels[score]);
      if (state.evidence[d.id] && state.evidence[d.id].trim()) {
        lines.push("");
        lines.push(`Evidence / next step: ${state.evidence[d.id].trim()}`);
      }
    });
    lines.push("");
    lines.push("## Suggested controls to inspect");
    cRecs.slice(0, 8).forEach(({ item }) => {
      lines.push(`- **${item.name}**: ${item.description}`);
      lines.push(`  - Evidence artifacts: ${item.evidence_artifacts.join("; ")}`);
    });
    lines.push("");
    lines.push("## Leadership practices");
    lRecs.slice(0, 5).forEach(({ item }) => {
      lines.push(`- **${item.name}** [${item.evidence_status}]: ${item.description}`);
      item.actions.forEach((a) => lines.push(`  - ${a}`));
    });
    lines.push("");
    lines.push("## Focus domains");
    focus.forEach((d) => lines.push(`- ${d.name}`));
    lines.push("");
    lines.push("## Interpretation note");
    lines.push("This is a heuristic self-reflection generated from a small evidence-based model. It is not an audit, certification, legal opinion, or proof of compliance. Validate applicable legal duties with qualified counsel and verify source versions before external reporting.");
    lines.push("");
    lines.push("## Source IDs");
    lines.push([...new Set([
      ...cRecs.flatMap(({ item }) => item.source_ids || []),
      ...focus.flatMap((d) => d.control_ids.flatMap((id) => controls[id]?.source_ids || [])),
    ])].join(", "));
    return lines.join("\n");
  }

  const preview = document.getElementById("report-preview");
  document.getElementById("generate-report").addEventListener("click", () => {
    updateResult();
    if (!state.report) return;
    preview.hidden = false;
    preview.textContent = state.report;
  });
  document.getElementById("copy-report").addEventListener("click", async () => {
    updateResult();
    if (!state.report) return;
    try {
      await navigator.clipboard.writeText(state.report);
      alert("Report copied.");
    } catch (_) {
      preview.hidden = false;
      preview.textContent = state.report;
      alert("Clipboard unavailable; select the report text manually.");
    }
  });
  document.getElementById("download-report").addEventListener("click", () => {
    updateResult();
    if (!state.report) return;
    const blob = new Blob([state.report], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "govai-maturity-report.md";
    a.click();
    URL.revokeObjectURL(url);
  });
  document.getElementById("reset").addEventListener("click", () => {
    if (!confirm("Clear answers stored in this browser?")) return;
    state.scores = {};
    state.evidence = {};
    save();
    renderDomains();
    updateResult();
    preview.hidden = true;
  });

  /* ---------- Risk map ---------- */
  const riskList = document.getElementById("risk-list");
  const riskSearch = document.getElementById("risk-search");

  function renderRisks(query = "") {
    const q = query.trim().toLowerCase();
    riskList.innerHTML = "";
    D.risks.risks.forEach((risk) => {
      const group = D.risks.groups.find((g) => g.id === risk.group_id);
      const haystack = [
        risk.name, risk.description, ...risk.warning_signals,
        ...risk.control_ids.map((id) => controls[id]?.name || ""),
        ...risk.lever_ids.map((id) => levers[id]?.name || ""),
      ].join(" ").toLowerCase();
      if (q && !haystack.includes(q)) return;

      const card = el("article", "risk-card");
      card.appendChild(el("h3", null, `${risk.id}. ${risk.name}`));
      const tags = el("div", "tag-row");
      tags.appendChild(el("span", "tag", group ? group.name : risk.group_id));
      risk.nist_functions.forEach((f) => tags.appendChild(el("span", "tag", `NIST ${f}`)));
      card.appendChild(tags);
      card.appendChild(el("p", null, risk.description));

      card.appendChild(el("h4", "small", "Warning signals"));
      const signals = el("ul");
      risk.warning_signals.forEach((s) => signals.appendChild(el("li", null, s)));
      card.appendChild(signals);

      card.appendChild(el("h4", "small", "Controls"));
      const cTags = el("div", "tag-row");
      risk.control_ids.forEach((id) => cTags.appendChild(el("span", "tag", controls[id]?.name || id)));
      card.appendChild(cTags);

      card.appendChild(el("h4", "small", "Leadership practices"));
      const lTags = el("div", "tag-row");
      risk.lever_ids.forEach((id) => lTags.appendChild(el("span", "tag lever", levers[id]?.name || id)));
      card.appendChild(lTags);

      riskList.appendChild(card);
    });
    if (!riskList.children.length) {
      riskList.appendChild(el("p", "small", "No risks match the search."));
    }
  }
  riskSearch.addEventListener("input", (e) => renderRisks(e.target.value));

  /* ---------- Evidence ---------- */
  const caseList = document.getElementById("case-list");
  D.cases.cases.forEach((c) => {
    const card = el("article", "case-card");
    card.appendChild(el("h3", null, c.title));
    card.appendChild(el("p", "small", c.period));
    card.appendChild(el("p", null, c.summary));

    c.facts.forEach((fact) => {
      const box = el("div", "fact");
      box.appendChild(el("p", null, fact.text));
      box.appendChild(el("span", `verification ${fact.verification}`, fact.verification.replaceAll("_", " ")));
      box.appendChild(el("p", "small", `Sources: ${fact.source_ids.join(", ")}`));
      card.appendChild(box);
    });

    card.appendChild(el("h4", null, "Practices"));
    const ul = el("ul");
    c.practices.forEach((p) => ul.appendChild(el("li", null, p)));
    card.appendChild(ul);

    card.appendChild(el("h4", null, "Limitations"));
    const lim = el("ul");
    c.limits.forEach((p) => lim.appendChild(el("li", null, p)));
    card.appendChild(lim);

    caseList.appendChild(card);
  });

  const tbody = document.getElementById("source-table");
  D.sources.sources.forEach((s) => {
    const tr = document.createElement("tr");
    [s.id, null, s.evidence_tier, s.verification].forEach((value, i) => {
      const td = document.createElement("td");
      if (i === 1) {
        td.appendChild(el("strong", null, s.title));
        td.appendChild(el("br"));
        td.appendChild(document.createTextNode(`${s.publisher}${s.year ? ", " + s.year : ""}. `));
        if (s.url) {
          const a = document.createElement("a");
          a.href = s.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = s.url;
          td.appendChild(a);
        }
        if (s.note) {
          td.appendChild(el("p", "small", s.note));
        }
      } else {
        td.textContent = value || "";
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  renderDomains();
  updateResult();
  renderRisks();
  }

  if (window.GOVAI_DATA) {
    start(window.GOVAI_DATA);
  } else {
    Promise.all(DATA_FILES.map((name) =>
      fetch(`../data/${name}.json`).then((response) => {
        if (!response.ok) throw new Error(`Missing ${name}.json`);
        return response.json();
      })
    )).then(([sources, controls, levers, risks, domains, cases]) => {
      start({ sources, controls, levers, risks, domains, cases });
    }).catch(() => {
      showDataError("The JSON data files could not be fetched. This usually happens when the page is opened directly from disk without a generated bundle.");
    });
  }
})();

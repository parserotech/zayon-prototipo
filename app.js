const $ = (s) => document.querySelector(s),
  icon = (n) => '<i data-lucide="' + n + '"></i>',
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
const staff = ["Camila Rocha", "Juliana Alves", "Beatriz Lima"],
  colors = ["purple", "green", "blue", "orange", "red"];
const types = ["Resposta", "Follow-up", "Pós-venda", "Confirmação"];
const pages = [
  "Recepção",
  "Conversas",
  "Tarefas",
  "Pacientes",
  "Fluxos de atendimento",
  "Metas e equipe",
  "Visão geral",
];
const symbols = [
  "headset",
  "messages-square",
  "list-checks",
  "users",
  "workflow",
  "chart-no-axes-combined",
  "layout-dashboard",
];
const day = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const now = new Date(),
  today = day(now),
  tomorrow = day(
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
  );
const seed = [
  [
    "Mariana Costa",
    0,
    "Primeira consulta • Avaliação",
    -32,
    "Oi! Vocês têm horário para uma avaliação esta semana?",
  ],
  [
    "Lucas Ferreira",
    1,
    "Orçamento de implante",
    -18,
    "Vou conversar com minha família e te retorno.",
  ],
  [
    "Fernanda Lima",
    2,
    "Pós-operatório • Extração",
    -8,
    "Obrigada pela atenção ontem!",
  ],
  ["Rafael Mendes", 3, "Consulta de amanhã • 14h30", 10],
  [
    "Juliana Santos",
    0,
    "Dúvida sobre clareamento",
    15,
    "Bom dia! Como faço para agendar um clareamento?",
  ],
  ["Pedro Henrique", 1, "Plano de tratamento • Ortodontia", 25],
  [
    "Ana Beatriz Souza",
    0,
    "Reagendamento de consulta",
    35,
    "Queria mudar o horário da minha consulta.",
  ],
  ["Bruno Martins", 2, "Acompanhamento • Restauração", 45],
  ["Carolina Rocha", 1, "Orçamento de facetas", 55],
  ["Caio Ribeiro", 3, "Consulta de amanhã • 16h", 65],
  [
    "Amanda Castro",
    0,
    "Avaliação de aparelho",
    70,
    "Tem avaliação de aparelho na sexta?",
  ],
  ["Flávio Gomes", 1, "Orçamento de prótese", 85],
  [
    "Paula Martins",
    0,
    "Primeira consulta",
    95,
    "Oi, vocês atendem aos sábados?",
  ],
  ["Luciana Ramos", 1, "Retomar tratamento", 110],
  ["Igor Oliveira", 2, "Acompanhamento • Limpeza", 125],
  ["Clara Braga", 0, "Consulta de rotina", 150, "Quero marcar uma limpeza."],
  ["Mateus Rocha", 3, "Consulta de amanhã • 17h", 165],
  [
    "Sofia Moraes",
    0,
    "Avaliação de implante",
    190,
    "Qual o próximo horário para avaliação?",
  ],
];
const defaults = [
  [
    "Primeiro atendimento",
    "Acolha o paciente e identifique o motivo do contato.",
    "Confirme a preferência de horário e combine o próximo passo.",
    "Olá, {nome}! Aqui é da Záyon Odontologia. Posso verificar os horários para você. Qual dia e período seriam melhores?",
  ],
  [
    "Follow-up de orçamento",
    "Revise a proposta enviada e as dúvidas do paciente.",
    "Registre a decisão ou combine uma data para retomar o contato.",
    "Oi, {nome}! Conseguiu avaliar o orçamento que enviamos? Ficou alguma dúvida em que eu possa ajudar?",
  ],
  [
    "Pós-venda",
    "Confira o procedimento realizado antes de escrever.",
    "Se houver uma queixa, encaminhe ao dentista responsável.",
    "Olá, {nome}! Como você está se sentindo depois do atendimento na Záyon? Se precisar, posso colocar você em contato com a equipe clínica.",
  ],
  [
    "Confirmação de consulta",
    "Confira a data e a hora na agenda.",
    "Registre a confirmação ou ofereça reagendamento.",
    "Oi, {nome}! Podemos confirmar seu horário de amanhã na Záyon Odontologia?",
  ],
];
let state = JSON.parse(localStorage.getItem("zion-demo-v1") || "null") || {
  flows: defaults,
  targets: [10, 12, 8],
  rows: seed.map(([name, type, note, minutes, msg], id) => ({
    name,
    type,
    note,
    id,
    owner: id % 3,
    minutes,
    date: today,
    log: msg ? [{ text: msg }] : [],
  })),
};
let { rows, flows, targets } = state,
  page = 6,
  tab = 0,
  query = "",
  timer;
const save = () => {
  localStorage.setItem("zion-demo-v1", JSON.stringify(state));
  render();
};
const due = (r) => !r.done && r.date <= today,
  late = (r) => due(r) && (r.date < today || r.minutes < 0);
const pending = () =>
  rows
    .filter(due)
    .sort((a, b) => a.date.localeCompare(b.date) || a.minutes - b.minutes);
const initials = (n) =>
  esc(
    n
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase(),
  );
const avatar = (n, i) =>
  '<span class="avatar person ' +
  colors[i % 5] +
  '">' +
  initials(n) +
  "</span>";
const btn = (name, call, cls = "link") =>
  '<button type="button" class="' +
  cls +
  '" onclick="' +
  call +
  '">' +
  name +
  "</button>";
const title = (name, desc, action = "") =>
  '<div class="flex title"><div><h1>' +
  name +
  "</h1><p>" +
  desc +
  '</p></div><div class="push">' +
  action +
  "</div></div>";
const add = () =>
  btn(
    icon("plus") + '<span class="wide">Novo atendimento</span>',
    "addCase()",
    "primary",
  );
function go(n, t = 0) {
  page = n;
  tab = t;
  query = "";
  $("aside").classList.remove("open");
  render();
  window.scrollTo(0, 0);
}
function render() {
  $("aside").innerHTML =
    '<div class="flex"><img src="zayon.webp" alt="Záyon Odontologia">' +
    btn(icon("x"), "closeMenu()", "mobile link push") +
    "</div><nav>" +
    btn(icon(symbols[6]) + pages[6], "go(6)", page === 6 ? "active" : "") +
    pages
      .slice(0, 6)
      .map(
        (n, i) =>
          (i === 0
            ? "<label>ATENDIMENTO</label>"
            : i === 4
              ? "<label>GESTÃO</label>"
              : "") +
          btn(
            icon(symbols[i]) +
              n +
              (i === 1
                ? '<span class="count push">' +
                  pending().filter((r) => !r.type).length +
                  "</span>"
                : ""),
            "go(" + i + ")",
            page === i ? "active" : "",
          ),
      )
      .join("") +
    '</nav><div style="margin-top:auto;padding:25px 8px"><small>Protótipo · Dados fictícios</small></div><footer class="flex">' +
    avatar("Camila Rocha", 0) +
    "<div><b>Camila Rocha</b><small>Recepção</small></div></footer>";
  $("header").innerHTML =
    btn(icon("menu"), "openMenu()", "mobile link") +
    icon("house") +
    icon("chevron-right") +
    "<b>" +
    pages[page] +
    '</b><div class="push flex muted date">' +
    icon("calendar-days") +
    now
      .toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      .replace(/^./, (s) => s.toUpperCase()) +
    "</div>" +
    btn(icon("bell"), "go(2,1)", "bell " + (pending().some(late) ? "dot" : ""));
  $("article").innerHTML =
    page === 6
      ? overview()
      : page === 0
        ? dashboard()
        : page <= 3
          ? listing()
          : page === 4
            ? protocols()
            : title(
                pages[5],
                "Acompanhe as tarefas de hoje e ajuste as metas da recepção.",
                btn("Editar metas", "editGoals()", "primary"),
              ) +
              '<div class="columns">' +
              goals() +
              team() +
              "</div>" +
              performanceTable();
  document.querySelectorAll("button:not([aria-label])").forEach((b) => {
    if (!b.textContent.trim())
      b.setAttribute(
        "aria-label",
        {
          "addCase()": "Novo atendimento",
          "go(2,1)": "Atrasados",
          "metricDetail(1)": "Detalhar custos",
          "openMenu()": "Menu",
          "closeMenu()": "Fechar menu",
        }[b.getAttribute("onclick")] || "Fechar",
      );
  });
  lucide.createIcons();
}
function openMenu() {
  $("aside").classList.add("open");
}
function closeMenu() {
  $("aside").classList.remove("open");
}
function spark(i, color) {
  let line = [
    "M0 30 Q9 30 15 21 T31 23 T49 20 T67 14 T85 12 T104 4",
    "M0 9 Q8 9 16 17 T34 12 T50 15 T70 23 T87 25 T104 33",
    "M0 32 Q9 30 16 23 T34 23 T52 18 T71 14 T88 13 T104 5",
    "M0 33 Q8 34 16 26 T34 25 T50 19 T68 14 T86 10 T104 4",
  ][i];
  return (
    '<svg class="spark" viewBox="0 0 105 46" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g' +
    i +
    '" x2="0" y2="1"><stop stop-color="' +
    color +
    '" stop-opacity=".21"/><stop offset="1" stop-color="' +
    color +
    '" stop-opacity="0"/></linearGradient></defs><path d="' +
    line +
    ' V46 H0Z" fill="url(#g' +
    i +
    ')"/><path d="' +
    line +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="2.3"/></svg>'
  );
}
const counts = () =>
  [7, 8, 5].map(
    (n, i) =>
      n + rows.filter((r) => r.done === today && r.type === i + 1).length,
  );
function dashboard() {
  const list = pending(),
    c = counts(),
    overdue = list.filter(late).length;
  return (
    title(
      "Painel da recepção",
      "Acompanhe os atendimentos e as metas de hoje.",
      add(),
    ) +
    '<div class="cards">' +
    [
      [
        "message-circle",
        "Sem resposta",
        list.filter((r) => !r.type).length,
        list.filter((r) => !r.type && late(r)).length + " em atraso",
        "purple",
        "#a4590e",
        "go(1)",
      ],
      [
        "clock-3",
        "Tempo médio",
        "4 min",
        "Meta de até 5 min",
        "blue",
        "#4387df",
        "showTime()",
      ],
      [
        "phone-outgoing",
        "Follow-ups",
        c[0],
        "Meta de " + targets[0] + " hoje",
        "orange",
        "#ee962e",
        "go(2,3)",
      ],
      [
        "heart-handshake",
        "Pós-venda",
        c[1],
        "Meta de " + targets[1] + " hoje",
        "green",
        "#17aa87",
        "go(2,4)",
      ],
    ]
      .map(([ic, n, v, d, cl, color, call], i) =>
        btn(
          '<div class="flex"><span class="icon ' +
            cl +
            '">' +
            icon(ic) +
            "</span>" +
            n +
            "</div><strong>" +
            v +
            "</strong><small>" +
            d +
            "</small>" +
            spark(i, color),
          call,
          "box card",
        ),
      )
      .join("") +
    '</div><div class="columns"><section class="box"><div class="flex head"><h2>Fila de atendimento</h2>' +
    btn("Ver todas " + icon("arrow-right"), "go(2)", "link push") +
    "</div>" +
    queue(true) +
    '</section><div class="stack">' +
    goals() +
    team() +
    "</div></div>"
  );
}
function goals() {
  return (
    '<section class="box pad"><div class="flex"><h2>Metas de hoje</h2>' +
    btn(
      page === 0 ? "Ver metas " + icon("arrow-right") : icon("pencil"),
      page === 0 ? "go(5)" : "editGoals()",
      "push link",
    ) +
    "</div>" +
    counts()
      .map(
        (v, i) =>
          '<div class="goal ' +
          ["purple", "green", "blue"][i] +
          '"><div class="flex">' +
          ["Follow-ups", "Pós-venda", "Confirmações"][i] +
          '<span class="push"><b>' +
          v +
          '</b><span class="muted"> / ' +
          targets[i] +
          '</span></span></div><div class="track"><div style="width:' +
          Math.min(100, (v / targets[i]) * 100) +
          '%"></div></div></div>',
      )
      .join("") +
    "</section>"
  );
}
function team() {
  return (
    '<section class="box pad"><div class="flex"><h2>Equipe online</h2><span class="badge green push">3 online</span></div>' +
    staff
      .map(
        (s, i) =>
          '<div class="team flex">' +
          avatar(s, i) +
          "<b>" +
          s +
          "</b>" +
          btn(
            pending().filter((r) => r.owner === i).length + " na fila",
            "ownerList(" + i + ")",
            "link push",
          ) +
          "</div>",
      )
      .join("") +
    "</section>"
  );
}
function performanceTable() {
  return (
    '<div class="box pad" style="margin-top:20px"><h2>Produção de hoje</h2>' +
    staff
      .map(
        (s, i) =>
          '<div class="team flex">' +
          avatar(s, i) +
          "<b>" +
          s +
          '</b><span class="push">' +
          ([8, 7, 5][i] +
            rows.filter((r) => r.done === today && r.owner === i && r.type)
              .length) +
          " tarefas de acompanhamento concluídas</span></div>",
      )
      .join("") +
    "</div>"
  );
}
function ownerList(i) {
  modal(
    staff[i],
    pending()
      .filter((r) => r.owner === i)
      .map(row)
      .join("") || empty,
  );
}
const empty = '<p class="pad">Nenhum atendimento nesta lista.</p>';
function row(r) {
  let when = r.done
    ? "Concluído"
    : r.date !== today
      ? r.date.split("-").reverse().slice(0, 2).join("/")
      : late(r)
        ? "há " + -r.minutes + " min"
        : "em " + r.minutes + " min";
  return btn(
    avatar(r.name, r.id) +
      '<span class="info"><b>' +
      esc(r.name) +
      "</b><small>" +
      esc(r.note) +
      (page ? " · " + staff[r.owner].split(" ")[0] : "") +
      '</small></span><span class="push badge ' +
      ["purple", "orange", "green", "blue"][r.type] +
      '">' +
      types[r.type] +
      '</span><span class="time ' +
      (late(r) ? "late" : "") +
      '">' +
      when +
      "</span>" +
      icon("chevron-right"),
    "detail(" + r.id + ")",
    "row",
  );
}
function queue(short = false) {
  const list = pending(),
    sets = [
      list,
      list.filter(late),
      ...types.map((_, i) => list.filter((r) => r.type === i)),
      rows.filter((r) => !r.done && r.date > today),
      rows.filter((r) => r.done),
    ];
  return (
    '<div class="tabs flex">' +
    [
      "Todas",
      "Atrasadas",
      "Respostas",
      "Follow-ups",
      "Pós-venda",
      "Confirmações",
      "Agendadas",
      "Concluídas",
    ]
      .slice(0, short ? 5 : 8)
      .map((v, i) =>
        btn(
          v +
            (i < 2 ? ' <span class="count">' + sets[i].length + "</span>" : ""),
          "go(" + page + "," + i + ")",
          tab === i ? "sel" : "",
        ),
      )
      .join("") +
    "</div>" +
    (sets[tab]
      .slice(0, short ? 7 : undefined)
      .map(row)
      .join("") || empty)
  );
}
function listing() {
  return (
    title(
      pages[page],
      [
        "",
        "Responda aos pacientes que aguardam o primeiro contato.",
        "Organize os contatos por prazo e tipo de atendimento.",
        "Consulte o histórico de atendimento de cada paciente.",
      ][page],
      add(),
    ) +
    '<div class="box" style="margin-top:22px;padding-top:20px">' +
    (page === 2
      ? queue()
      : '<div style="padding:0 20px 20px"><input type="search" placeholder="Buscar paciente" oninput="search(this.value)"></div><div id="results">' +
        results() +
        "</div>") +
    "</div>"
  );
}
function results() {
  return (
    (page === 1
      ? pending().filter((r) => r.type === 0)
      : [...rows].sort((a, b) => a.name.localeCompare(b.name))
    )
      .filter((r) => r.name.toLowerCase().includes(query))
      .map(row)
      .join("") || empty
  );
}
function search(v) {
  query = v.toLowerCase();
  $("#results").innerHTML = results();
  lucide.createIcons();
}
const dialog = $("dialog");
function modal(name, html) {
  dialog.innerHTML =
    '<div class="flex" style="margin-bottom:20px"><h2>' +
    esc(name) +
    "</h2>" +
    btn(icon("x"), "dialog.close()", "push link") +
    "</div>" +
    html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  lucide.createIcons();
}
function finish(msg) {
  dialog.close();
  save();
  $("output").textContent = msg;
  $("output").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("output").hidden = true), 3200);
}
function showTime() {
  modal(
    "Tempo médio de primeira resposta",
    "<h1>4 minutos</h1><p>Meta de até 5 minutos. Média entre a chegada da primeira mensagem e a resposta da recepção.</p><p>Valor de demonstração fixo. Os gráficos ilustram os últimos sete dias.</p>",
  );
}
function field(n, html) {
  return "<label>" + n + html + "</label>";
}
function choose(values, id, val = 0) {
  return (
    '<select id="' +
    id +
    '">' +
    values
      .map(
        (v, i) =>
          '<option value="' +
          i +
          '" ' +
          (val === i ? "selected" : "") +
          ">" +
          esc(v) +
          "</option>",
      )
      .join("") +
    "</select>"
  );
}
const submit = (n) => '<button class="primary">' + n + "</button>";
function addCase() {
  modal(
    "Novo atendimento",
    '<form onsubmit="createCase(event)">' +
      field(
        "Paciente",
        '<input id="patient" required maxlength="55" pattern=".*\\S.*" placeholder="Nome completo">',
      ) +
      field(
        "Motivo do contato",
        '<input id="reason" required maxlength="75" pattern=".*\\S.*" placeholder="Ex. Avaliação de implante">',
      ) +
      field("Tipo", choose(types, "kind")) +
      field("Responsável", choose(staff, "owner")) +
      field(
        "Data",
        '<input type="date" required id="date" min="' +
          today +
          '" value="' +
          today +
          '">',
      ) +
      submit("Criar atendimento") +
      "</form>",
  );
}
function createCase(e) {
  e.preventDefault();
  rows.push({
    id: rows.length,
    name: $("#patient").value.trim(),
    note: $("#reason").value.trim(),
    type: +$("#kind").value,
    owner: +$("#owner").value,
    date: $("#date").value,
    minutes: 5,
    log: [],
  });
  page = 2;
  tab = $("#date").value === today ? 0 : 6;
  finish("Atendimento criado");
}
function detail(id) {
  const r = rows[id],
    flow = flows[r.type];
  modal(
    r.name,
    '<span class="badge ' +
      colors[[0, 3, 1, 2][r.type]] +
      '">' +
      types[r.type] +
      "</span><p>" +
      esc(r.note) +
      '</p><div class="flex" style="margin:16px 0">Responsável ' +
      choose(staff, "owner", r.owner) +
      '</div><div class="box pad"><h3>' +
      esc(flow[0]) +
      "</h3><p>1. " +
      esc(flow[1]) +
      "</p><p>2. " +
      esc(flow[2]) +
      '</p></div><h3 style="margin:20px 0 10px">Histórico de contato</h3>' +
      (r.log
        .map(
          (m) =>
            '<div class="message ' +
            (m.by ? "sent" : "") +
            '">' +
            esc(m.text) +
            "<small>" +
            esc(m.by || r.name) +
            "</small></div>",
        )
        .join("") || "<p>Sem mensagens anteriores.</p>") +
      (r.done
        ? "<p>Concluído em " + r.done.split("-").reverse().join("/") + "</p>"
        : '<form onsubmit="sendDemo(event,' +
          id +
          ')">' +
          field(
            "Mensagem sugerida",
            '<textarea required rows="4" id="msg">' +
              esc(flow[3].replaceAll("{nome}", () => r.name.split(" ")[0])) +
              "</textarea>",
          ) +
          submit("Simular envio e concluir") +
          '<small>Demonstração local. Nenhuma mensagem será enviada.</small></form><div class="flex" style="margin-top:18px">' +
          btn("Agendar retorno", "reschedule(" + id + ")", "") +
          btn("Concluir sem enviar", "complete(" + id + ")", "link") +
          "</div>"),
  );
  $("#owner").disabled = !!r.done;
  $("#owner").onchange = (e) => {
    r.owner = +e.target.value;
    save();
  };
}
function sendDemo(e, id) {
  e.preventDefault();
  let text = $("#msg").value.trim();
  if (!text) return;
  rows[id].log.push({ text, by: staff[rows[id].owner] });
  complete(id);
}
function complete(id) {
  rows[id].done = today;
  finish("Atendimento concluído");
}
function reschedule(id) {
  modal(
    "Agendar retorno",
    "<p>" +
      esc(rows[id].name) +
      '</p><form onsubmit="schedule(event,' +
      id +
      ')">' +
      field(
        "Data do próximo contato",
        '<input type="date" required min="' +
          tomorrow +
          '" value="' +
          tomorrow +
          '" id="date">',
      ) +
      field("Tipo", choose(types, "kind", 1)) +
      field(
        "Lembrete",
        '<input required maxlength="75" id="reason" value="' +
          esc(rows[id].note) +
          '">',
      ) +
      submit("Agendar retorno") +
      "</form>",
  );
}
function schedule(e, id) {
  e.preventDefault();
  const r = rows[id];
  r.log.push({
    text:
      "Retorno agendado para " +
      $("#date").value.split("-").reverse().join("/") +
      " · " +
      r.note,
    by: staff[r.owner],
  });
  Object.assign(r, {
    date: $("#date").value,
    type: +$("#kind").value,
    note: $("#reason").value,
    minutes: 30,
  });
  finish("Retorno marcado em Tarefas › Agendadas");
}
function protocols() {
  return (
    title(
      pages[4],
      "Padronize as etapas e a mensagem sugerida para cada tipo de contato.",
    ) +
    '<div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))">' +
    flows
      .map(
        (f, i) =>
          '<div class="box pad"><div class="flex"><h2>' +
          f[0] +
          "</h2>" +
          btn(icon("pencil") + "Editar", "editFlow(" + i + ")", "link push") +
          "</div><p>1. " +
          esc(f[1]) +
          "</p><p>2. " +
          esc(f[2]) +
          '</p><div class="message">' +
          esc(f[3]) +
          "</div></div>",
      )
      .join("") +
    "</div>"
  );
}
function editFlow(i) {
  modal(
    flows[i][0],
    '<form onsubmit="updateFlow(event,' +
      i +
      ')">' +
      flows[i]
        .slice(1)
        .map((v, j) =>
          field(
            [
              "Primeiro passo",
              "Próximo passo",
              "Mensagem · use {nome} para personalizar",
            ][j],
            '<textarea required rows="' +
              (j === 2 ? 4 : 2) +
              '">' +
              esc(v) +
              "</textarea>",
          ),
        )
        .join("") +
      submit("Salvar fluxo") +
      "</form>",
  );
}
function updateFlow(e, i) {
  e.preventDefault();
  flows[i] = [
    flows[i][0],
    ...Array.from(dialog.querySelectorAll("textarea"), (el) => el.value),
  ];
  finish("Fluxo atualizado");
}
function editGoals() {
  modal(
    "Metas diárias da equipe",
    '<form onsubmit="updateGoals(event)">' +
      targets
        .map((v, i) =>
          field(
            types[i + 1],
            '<input type="number" min="1" max="999" required value="' +
              v +
              '">',
          ),
        )
        .join("") +
      submit("Salvar metas") +
      "</form>",
  );
}
function updateGoals(e) {
  e.preventDefault();
  dialog.querySelectorAll("input").forEach((el, i) => (targets[i] = +el.value));
  finish("Metas atualizadas");
}
// Períodos móveis de demonstração. Cada coluna contém entradas e saídas em reais.
const samples = {
  30: {
    cash: [
      [12800, 8400],
      [19200, 10200],
      [15400, 6900],
      [23100, 11700],
      [18400, 9200],
      [25900, 13200],
    ],
    billing: 124800,
    people: 248,
    fresh: 54,
    visits: 302,
    missed: 18,
    cancel: 12,
    slots: 380,
    plans: 96,
    sold: 62,
    over: 4750,
    prior: [110400, 56800, 45700, 218],
    mix: [36, 24, 18, 14, 8],
  },
  7: {
    cash: [
      [3800, 1200],
      [5200, 2200],
      [3400, 1800],
      [6300, 3500],
      [4400, 2000],
      [2600, 900],
      [4900, 3100],
    ],
    billing: 32900,
    people: 61,
    fresh: 15,
    visits: 74,
    missed: 4,
    cancel: 3,
    slots: 90,
    plans: 26,
    sold: 18,
    over: 1200,
    prior: [31200, 15700, 15100, 57],
    mix: [32, 25, 21, 14, 8],
  },
  90: {
    cash: [
      [27900, 17200],
      [32500, 16300],
      [37100, 19800],
      [30400, 14200],
      [42500, 20100],
      [38100, 17400],
      [32000, 18600],
      [38500, 18600],
      [44300, 22400],
    ],
    billing: 362700,
    people: 611,
    fresh: 145,
    visits: 870,
    missed: 64,
    cancel: 39,
    slots: 1120,
    plans: 265,
    sold: 168,
    over: 11360,
    prior: [320200, 150100, 135200, 571],
    mix: [35, 25, 16, 15, 9],
  },
};
let period = 30;
const money = (v) => "R$ " + Math.round(v).toLocaleString("pt-BR");
const rate = (x, y) =>
  ((100 * x) / y).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + "%";
const shortDate = (offset) =>
  new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset,
  ).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
const categories = [
  "Equipe",
  "Materiais",
  "Laboratório",
  "Estrutura",
  "Outros",
];
const palette = ["#975617", "#d39845", "#edc989", "#71988c", "#b9afa1"];
const dot = (color) =>
  '<i class="swatch" style="background:' + color + '"></i>';
const values = () => {
  const d = samples[period],
    sum = (i) => d.cash.reduce((a, p) => a + p[i], 0);
  return [d.billing, sum(1), sum(0) - sum(1), d.people];
};
const metrics = [
  "Faturamento",
  "Custos pagos",
  "Saldo do período",
  "Pacientes atendidos",
];
const format = (i, x) => (i === 3 ? x : money(x));
function overview() {
  const d = samples[period],
    v = values(),
    inc = v[1] + v[2],
    n = d.cash.length,
    step = period / n;
  const scale = Math.ceil(Math.max(...d.cash.flat()) / 4000) * 1000;
  const series = d.cash
    .map(([a, b], i) => {
      const start = shortDate(1 - period + i * step),
        end = shortDate((i + 1) * step - period);
      return (
        '<button onclick="cashDetail(' +
        i +
        ')" title="' +
        start +
        " • " +
        money(a) +
        " recebidos e " +
        money(b) +
        ' pagos"><span><i style="height:' +
        (100 * a) / (4 * scale) +
        '%"></i><i style="height:' +
        (100 * b) / (4 * scale) +
        '%"></i></span><small>' +
        start +
        "</small></button>"
      );
    })
    .join("");
  let pos = 0;
  const ring = d.mix
    .map((v, i) => palette[i] + " " + pos + "% " + (pos += v) + "%")
    .join(",");
  return (
    '<div class="overview">' +
    title(
      "Visão geral",
      "Záyon Odontologia · " +
        shortDate(1 - period) +
        " a " +
        shortDate(0) +
        " de " +
        now.getFullYear(),
      '<label class="period flex">' +
        icon("calendar-days") +
        '<select aria-label="Período" onchange="period=Number(this.value);render()">' +
        [7, 30, 90]
          .map(
            (days) =>
              '<option value="' +
              days +
              '" ' +
              (period === days ? "selected" : "") +
              ">Últimos " +
              days +
              " dias</option>",
          )
          .join("") +
        "</select></label>",
    ) +
    '<div class="cards">' +
    v
      .map((x, i) => {
        const delta = x - d.prior[i];
        return btn(
          '<span class="flex"><span class="icon">' +
            icon(["wallet", "receipt-text", "trending-up", "users"][i]) +
            "</span>" +
            metrics[i] +
            "</span><strong>" +
            format(i, x) +
            '</strong><span class="compare"><b class="' +
            (delta > 0 === (i !== 1) ? "up" : "down") +
            '">' +
            (delta > 0 ? "↗ " : "↘ ") +
            rate(Math.abs(delta), d.prior[i]) +
            "</b> vs. período anterior</span>",
          "metricDetail(" + i + ")",
          "box kpi",
        );
      })
      .join("") +
    "</div>" +
    cfStrip() +
    '<div class="charts"><section class="box pad"><div class="flex"><h2>Fluxo de caixa</h2>' +
    btn("Detalhes " + icon("arrow-up-right"), "cashDetail()", "link push") +
    '</div><div class="legend flex">' +
    dot("#a66020") +
    "Recebido <b>" +
    money(inc) +
    "</b> " +
    dot("#ebc686") +
    "Pago <b>" +
    money(v[1]) +
    '</b></div><div class="plot"><div class="axis">' +
    [4, 3, 2, 1, 0]
      .map(
        (i) => "<span>" + (i ? (i * scale) / 1000 + " mil" : "0") + "</span>",
      )
      .join("") +
    '</div><div class="bars">' +
    series +
    '</div></div><small class="caption">Em reais · ' +
    (step === 1
      ? "Valores diários"
      : "Totais a cada " + step + " dias, pela data de início") +
    "</small></section>" +
    '<section class="box pad"><div class="flex"><h2>Distribuição dos custos</h2>' +
    btn(icon("arrow-up-right"), "metricDetail(1)", "link push detailCost") +
    '</div><div class="composition"><button onclick="metricDetail(1)" class="ring" style="background:conic-gradient(' +
    ring +
    ')"><span><small>Total pago</small><b>' +
    money(v[1]) +
    '</b></span></button><div class="key">' +
    d.mix
      .map(
        (x, i) =>
          '<div class="flex">' +
          dot(palette[i]) +
          categories[i] +
          '<b class="push">' +
          x +
          "%</b></div>",
      )
      .join("") +
    "</div></div></section></div>" +
    '<div class="summaries">' +
    [
      [
        "calendar-check",
        "Agenda",
        [
          ["Ocupação", rate(d.visits + d.missed, d.slots)],
          ["Consultas realizadas", d.visits],
          ["Faltas", d.missed],
          ["Cancelamentos", d.cancel],
        ],
      ],
      [
        "user-round-plus",
        "Pacientes",
        [
          ["Novos pacientes", d.fresh],
          ["Recorrentes", d.people - d.fresh],
          ["Ticket por consulta", money(d.billing / d.visits)],
          ["Taxa de faltas", rate(d.missed, d.visits + d.missed)],
        ],
      ],
      [
        "clipboard-check",
        "Orçamentos",
        [
          ["Conversão", rate(d.sold, d.plans)],
          ["Apresentados", d.plans],
          ["Aprovados", d.sold],
          ["Sem aprovação", d.plans - d.sold],
        ],
      ],
    ]
      .map(
        ([ic, name, items]) =>
          '<section class="box pad"><h2 class="flex">' +
          icon(ic) +
          name +
          "</h2>" +
          lines(items) +
          "</section>",
      )
      .join("") +
    '</div><div class="box pad flex work"><b>Recepção hoje</b><span>' +
    pending().length +
    " pendências · " +
    pending().filter(late).length +
    " em atraso</span>" +
    btn("Abrir recepção " + icon("arrow-right"), "go(0)", "push link") +
    "</div></div>"
  );
}
function lines(items) {
  return items
    .map(
      ([label, value]) =>
        '<div class="line flex">' +
        label +
        '<b class="push">' +
        value +
        "</b></div>",
    )
    .join("");
}
function metricDetail(i) {
  const d = samples[period],
    v = values();
  const items = [
    [
      ["Procedimentos faturados", money(v[0])],
      ["Média por consulta", money(v[0] / d.visits)],
      ["Em atraso sobre o faturado", money(d.over)],
    ],
    categories.map((name, j) => [name, money((d.mix[j] * v[1]) / 100)]),
    [
      ["Recebimentos", money(v[1] + v[2])],
      ["Custos pagos", money(v[1])],
      ["Saldo sobre entradas", rate(v[2], v[1] + v[2])],
    ],
    [
      ["Novos pacientes", d.fresh],
      ["Recorrentes", d.people - d.fresh],
      ["Consultas realizadas", d.visits],
    ],
  ];
  modal(
    metrics[i],
    "<h1>" +
      format(i, v[i]) +
      "</h1><p>Últimos " +
      period +
      " dias · " +
      format(i, d.prior[i]) +
      " no período anterior</p>" +
      lines(items[i]) +
      "<p>" +
      [
        "Valor dos procedimentos realizados, incluindo parcelas ainda a receber.",
        "Despesas efetivamente pagas no período.",
        "Recebimentos menos custos pagos. Inclui parcelas de tratamentos de outros períodos.",
        "Cada paciente conta uma vez, mesmo quando fez várias consultas.",
      ][i] +
      "</p>",
  );
}
function cashDetail(index) {
  const d = samples[period],
    step = period / d.cash.length;
  modal(
    "Fluxo de caixa",
    d.cash
      .map(([a, b], i) =>
        index !== undefined && index !== i
          ? ""
          : '<div class="message"><b>' +
            shortDate(1 - period + i * step) +
            (step === 1 ? "" : " a " + shortDate((i + 1) * step - period)) +
            "</b>" +
            lines([
              ["Recebido", money(a)],
              ["Pago", money(b)],
              ["Saldo", money(a - b)],
            ]) +
            "</div>",
      )
      .join(""),
  );
}
render();

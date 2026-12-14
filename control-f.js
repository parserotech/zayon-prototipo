// Exemplos para demonstração. O fornecedor ainda não confirmou o formato de troca.
const cfExamples = {
  7: {
    due: 4500,
    overdueCount: 3,
    waiting: 6,
    proposals: 11300,
    pf: 8200,
    tax: 3200,
    receipts: 14,
    invoices: 28,
    review: 2,
  },
  30: {
    due: 18600,
    overdueCount: 11,
    waiting: 23,
    proposals: 42600,
    pf: 34600,
    tax: 11900,
    receipts: 59,
    invoices: 106,
    review: 7,
  },
  90: {
    due: 45100,
    overdueCount: 26,
    waiting: 60,
    proposals: 124900,
    pf: 96500,
    tax: 33600,
    receipts: 171,
    invoices: 317,
    review: 17,
  },
};
function cfCards() {
  const d = samples[period],
    f = cfExamples[period],
    v = values(),
    received = v[1] + v[2];
  return [
    [
      "alarm-clock",
      "Em atraso",
      money(d.over),
      f.overdueCount + " parcelas vencidas",
      [
        ["A vencer", money(f.due)],
        ["Vencido", money(d.over)],
        ["Total em aberto", money(f.due + d.over)],
      ],
      "Parcelas em aberto dos procedimentos faturados no período. Confira os pagamentos recentes antes de iniciar a cobrança.",
    ],
    [
      "clipboard-list",
      "Orçamentos em aberto",
      money(f.proposals),
      f.waiting + " aguardando decisão",
      [
        ["Apresentados", d.plans],
        ["Aprovados", d.sold],
        ["Aguardando decisão", f.waiting],
        ["Recusados ou expirados", d.plans - d.sold - f.waiting],
      ],
      "Valor das propostas ainda em análise pelo paciente. Revise os contatos anteriores antes de fazer um novo follow-up.",
    ],
    [
      "calculator",
      "Impostos estimados",
      money(f.tax),
      rate(f.tax, received) + " dos recebimentos",
      [
        ["Recebido como PF", money(f.pf)],
        ["Recebido como PJ", money(received - f.pf)],
        ["Total recebido", money(received)],
      ],
      "Estimativa ilustrativa sobre os recebimentos. Não reduz o saldo de caixa. O painel considera como saída apenas pagamentos realizados.",
    ],
    [
      "file-check-2",
      "Documentos a conferir",
      f.review,
      "Recibos e notas fiscais",
      [
        ["Recibos emitidos", f.receipts],
        ["NFS-e emitidas", f.invoices],
        ["Recebimentos em revisão", f.review],
      ],
      "Confira se cada recebimento sinalizado já tem o documento correspondente no Control F. O painel não emite documentos.",
    ],
  ];
}
function cfStrip() {
  return (
    '<section class="box cf"><div class="flex cfHead"><h2>Control F</h2><span>Simulação</span>' +
    btn("Como integrar " + icon("plug"), "cfInfo()", "link push") +
    '</div><div class="cfGrid">' +
    cfCards()
      .map(([ic, label, value, desc], i) =>
        btn(
          '<span class="flex">' +
            icon(ic) +
            label +
            "</span><strong>" +
            value +
            "</strong><small>" +
            desc +
            "</small>",
          "cfDetail(" + i + ")",
          "cfItem",
        ),
      )
      .join("") +
    "</div></section>"
  );
}
function cfDetail(i) {
  const [, label, value, desc, breakdown, explain] = cfCards()[i];
  modal(
    label,
    "<small>Simulação · Últimos " +
      period +
      " dias</small><h1>" +
      value +
      "</h1><p>" +
      desc +
      "</p>" +
      lines(breakdown) +
      '<div class="message">' +
      explain +
      "</div>" +
      (i === 1
        ? btn(
            "Ver tarefas de follow-up " + icon("arrow-right"),
            "dialog.close();go(2,3)",
          )
        : "") +
      btn("Como integrar o Control F", "cfInfo()", "link cfMore"),
  );
}
const cfHeader =
  "dias;recebido_pf;recebido_pj;custos_pagos;impostos_estimados;recibos;notas;em_revisao";
const cfDemo = cfHeader + "\n30;34600,00;80200,00;59600,00;11900,00;59;106;7";
function cfInfo() {
  modal(
    "Integração com o Control F",
    '<span class="badge orange">Sem conexão · Dados fictícios</span><p>O Control F reúne financeiro, documentos fiscais, agenda e orçamentos. Precisamos confirmar com o suporte quais dados a Záyon pode consultar por API ou exportar.</p>' +
      '<div class="message"><b>Como seria a integração</b><p>O painel receberia totais por período. A recepção usaria o status da agenda e dos orçamentos para priorizar retornos, sem repetir confirmações do WhatsApp.</p></div>' +
      "<h3>Teste de leitura de CSV</h3><p>O modelo é da Parsero. Use apenas totais fictícios. A prévia roda neste navegador, sem salvar o arquivo ou alterar o painel.</p>" +
      '<a class="cfDownload flex" download="modelo-parsero.csv" href="data:text/csv;charset=utf-8,' +
      encodeURIComponent("\ufeff" + cfDemo) +
      '">' +
      icon("download") +
      " Baixar modelo CSV</a>" +
      '<label class="cfFile">Escolher CSV de teste<input type="file" accept=".csv" onchange="cfRead(this)"></label>' +
      btn("Testar com o exemplo", "cfPreview(cfDemo)", "primary cfMore") +
      '<div id="cfResult" role="status"></div>' +
      '<a class="cfDownload flex" href="https://controlf.com.br/" target="_blank" rel="noopener">Site do fornecedor ' +
      icon("external-link") +
      "</a>",
  );
}
async function cfRead(input) {
  const file = input.files[0],
    block = $("#cfResult");
  if (!file) return;
  try {
    if (file.size > 2048) throw Error();
    const text = await file.text();
    if (block.isConnected) cfPreview(text);
  } catch {
    block.textContent =
      "Use o modelo com uma única linha de totais de até 2 KB.";
  }
}
function cfPreview(raw) {
  const block = $("#cfResult"),
    parts = raw.trim().split(/\r?\n/),
    fields = parts[1]?.split(";") || [];
  if (
    parts.length !== 2 ||
    parts[0] !== cfHeader ||
    fields.length !== 8 ||
    !["7", "30", "90"].includes(fields[0]) ||
    !fields.every((s, i) =>
      (i > 0 && i < 5 ? /^\d{1,9}([,.]\d{1,2})?$/ : /^\d{1,7}$/).test(s),
    )
  ) {
    block.textContent =
      "Formato inválido. Use o cabeçalho do modelo e uma linha de valores positivos ou zero, sem separador de milhar. Períodos aceitos de 7, 30 ou 90 dias.";
    return;
  }
  const [days, pf, pj, cost, tax, receipts, invoices, review] = fields.map(
    (s) => Number(s.replace(",", ".")),
  );
  const brl = (x) =>
    x.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  block.innerHTML =
    '<div class="message"><b>Prévia · ' +
    days +
    " dias</b>" +
    lines([
      ["Recebido PF + PJ", brl(pf + pj)],
      ["Custos pagos", brl(cost)],
      ["Saldo do período", brl(pf + pj - cost)],
      ["Impostos estimados", brl(tax)],
      ["Recibos / NFS-e", receipts + " / " + invoices],
      ["Em revisão", review],
    ]) +
    "</div>";
  block.scrollIntoView({ block: "nearest" });
}

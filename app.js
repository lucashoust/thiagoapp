let clientes = JSON.parse(localStorage.getItem("clientes")) || [];

const ctx = document.getElementById("financeChart");

let chart = new Chart(ctx, {
  type: "doughnut",
  data: {
    labels: ["Investido", "Recebido"],
    datasets: [{
      data: [0, 0],
      backgroundColor: ["#7f3cff", "#00ff88"]
    }]
  }
});

function salvar() {
  localStorage.setItem("clientes", JSON.stringify(clientes));
}

function gerarParcelas(valor, juros, qtd, tipo) {
  let total = valor + (valor * juros / 100);
  let valorParcela = total / qtd;
  let parcelas = [];
  let data = new Date();

  for (let i = 0; i < qtd; i++) {
    let vencimento = new Date(data);
    tipo === "mensal"
      ? vencimento.setMonth(data.getMonth() + i + 1)
      : vencimento.setDate(data.getDate() + (i + 1) * 7);

    parcelas.push({
      valor: valorParcela.toFixed(2),
      vencimento: vencimento.toISOString().split("T")[0],
      status: "pendente"
    });
  }
  return parcelas;
}

function addCliente() {
  let nome = document.getElementById("nome").value;
  let valor = parseFloat(document.getElementById("valor").value);
  let juros = parseFloat(document.getElementById("juros").value);
  let qtd = parseInt(document.getElementById("parcelas").value);
  let tipo = document.getElementById("tipo").value;

  if (!nome || !valor || !juros || !qtd) return alert("Preencha todos os campos!");

  clientes.push({
    nome,
    valor,
    juros,
    parcelas: gerarParcelas(valor, juros, qtd, tipo)
  });

  salvar();
  render();
}

function pagarParcela(clienteIndex) {
  let cliente = clientes[clienteIndex];
  let p = cliente.parcelas.find(p => p.status === "pendente");
  if (p) p.status = "paga";
  salvar();
  render();
}

function quitar(clienteIndex) {
  clientes[clienteIndex].parcelas.forEach(p => p.status = "paga");
  salvar();
  render();
}

function gerarPDF(cliente) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 10;
  doc.text(`Cliente: ${cliente.nome}`, 10, y); y += 10;

  let totalReceber = cliente.parcelas.reduce((s, p) => s + parseFloat(p.valor), 0);
  let recebido = cliente.parcelas
    .filter(p => p.status === "paga")
    .reduce((s, p) => s + parseFloat(p.valor), 0);

  doc.text(`Total Investido: R$ ${cliente.valor}`, 10, y); y += 10;
  doc.text(`Total a Receber: R$ ${totalReceber.toFixed(2)}`, 10, y); y += 10;
  doc.text(`Total Recebido: R$ ${recebido.toFixed(2)}`, 10, y); y += 10;
  doc.text(`Lucro Líquido: R$ ${(recebido - cliente.valor).toFixed(2)}`, 10, y); y += 10;

  cliente.parcelas.forEach((p, i) => {
    doc.text(
      `Parcela ${i + 1}: R$ ${p.valor} | ${p.vencimento} | ${p.status}`,
      10, y
    );
    y += 8;
  });

  doc.save(`${cliente.nome}.pdf`);
}

function render() {
  let container = document.getElementById("clientes");
  container.innerHTML = "";

  let investido = 0;
  let recebido = 0;

  clientes.forEach((c, i) => {
    investido += c.valor;

    let status = "emdia";
    c.parcelas.forEach(p => {
      if (p.status === "paga") recebido += parseFloat(p.valor);
      if (p.status === "pendente" && new Date(p.vencimento) < new Date()) {
        status = "atrasado";
      }
    });

    let div = document.createElement("div");
    div.className = `cliente ${status}`;
    div.innerHTML = `
      <h3>${c.nome}</h3>
      <p>Status: ${status === "emdia" ? "🟢 Em dia" : "🔴 Atrasado"}</p>
      <button onclick="pagarParcela(${i})">Dar Baixa Parcela</button>
      <button onclick="quitar(${i})">Quitar Dívida</button>
      <button onclick="gerarPDF(clientes[${i}])">Gerar PDF</button>
    `;
    container.appendChild(div);
  });

  document.getElementById("totalInvestido").innerText = `R$ ${investido.toFixed(2)}`;
  document.getElementById("totalRecebido").innerText = `R$ ${recebido.toFixed(2)}`;
  document.getElementById("lucroLiquido").innerText =
    `R$ ${(recebido - investido).toFixed(2)}`;

  chart.data.datasets[0].data = [investido, recebido];
  chart.update();
}

render();

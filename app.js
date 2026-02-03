
let clientes = JSON.parse(localStorage.getItem('clientes')) || [];

function salvarCliente() {
const nome = document.getElementById('nome').value;
const valor = parseFloat(document.getElementById('valor').value);
const juros = parseFloat(document.getElementById('juros').value);
const parcelas = parseInt(document.getElementById('parcelas').value);
const tipo = document.getElementById('tipo').value;
if(!nome || !valor) return alert('Preencha os campos obrigatórios');

let cliente = clientes.find(c => c.nome === nome);

if(cliente){
cliente.valor += valor;
gerarParcelas(cliente);
}else{
cliente = {nome, valor, juros, parcelas, tipo, recebido:0, parcelasLista:[]};
gerarParcelas(cliente);
clientes.push(cliente);
}

salvar();
render();
}

function gerarParcelas(cliente){
cliente.parcelasLista = [];
let total = cliente.valor + (cliente.valor * (cliente.juros||0)/100);
if(cliente.tipo === 'fixo'){
cliente.parcelasLista.push({valor:total, vencimento:new Date().toISOString(), paga:false});
}else{
let valorParcela = total / cliente.parcelas;
for(let i=0;i<cliente.parcelas;i++){
let data = new Date();
if(cliente.tipo === 'mensal') data.setMonth(data.getMonth()+i+1);
else data.setDate(data.getDate()+(7*(i+1)));
cliente.parcelasLista.push({valor:valorParcela, vencimento:data.toISOString(), paga:false});
}
}
}

function pagar(nome){
let c = clientes.find(x=>x.nome===nome);
let p = c.parcelasLista.find(p=>!p.paga);
if(p){
p.paga=true;
c.recebido+=p.valor;
}
salvar();
render();
}

function quitar(nome){
let c = clientes.find(x=>x.nome===nome);
c.parcelasLista.forEach(p=>{
if(!p.paga){
p.paga=true;
c.recebido+=p.valor;
}
});
salvar();
render();
}

function excluir(nome){
clientes = clientes.filter(c=>c.nome!==nome);
salvar();
render();
}

function salvar(){
localStorage.setItem('clientes',JSON.stringify(clientes));
}

function render(){
const lista = document.getElementById('listaClientes');
lista.innerHTML='';
let investido=0, recebido=0;
clientes.forEach(c=>{
investido+=c.valor;
recebido+=c.recebido;
let atrasado = c.parcelasLista.some(p=>!p.paga && new Date(p.vencimento) < new Date());
let div=document.createElement('div');
div.className='cliente'+(atrasado?' atrasado':'');
div.innerHTML=`<h3>${c.nome}</h3>
<p>Tipo: ${c.tipo}</p>
<p>Investido: R$ ${c.valor.toFixed(2)}</p>
<p>Recebido: R$ ${c.recebido.toFixed(2)}</p>
<div class="actions">
<button onclick="pagar('${c.nome}')">Pagar Parcela</button>
<button onclick="quitar('${c.nome}')">Quitar</button>
<button onclick="excluir('${c.nome}')">Excluir</button>
</div>`;
lista.appendChild(div);
});

document.getElementById('totalInvestido').innerText='R$ '+investido.toFixed(2);
document.getElementById('totalRecebido').innerText='R$ '+recebido.toFixed(2);
document.getElementById('lucroLiquido').innerText='R$ '+(recebido-investido).toFixed(2);
}

render();

let listaProdutos = []
let precoProdutoSelecionado = 0;
let perfilAtual = 'comprador'
let minhasCargas = JSON.parse(localStorage.getItem('agrolucro_cargas')) || [];
//===============================================================
 function normalizarBusca (texto){
  

    return String(texto || ""). normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()
 }
//===============================================================
fetch('produtos.json')
    .then(resposta => resposta.json())
    .then(dados => {
        listaProdutos = dados;
        console.log("Produtos carregados com sucesso!", listaProdutos.length);


    })
    .catch(erro => console.log("Erro ao carregar o JSON:", erro));

//peguei o html

const inputBusca = document.getElementById('busca-produto');
const caixaResultados = document.getElementById('lista-resultados');
const botaoBuscar = document.getElementById('btn-buscar');

//escuta cada tecla digitada pelo usuario
inputBusca.addEventListener('input', (e) => {
    const textoDigitado = normalizarBusca(e.target.value).toLowerCase().trim();

    
    //se o usuario apagar tudo limpa caixa de resultados e para por aqui
    if (textoDigitado === "") {
        caixaResultados.innerText = "";
        return;
    }
    // Filtra o nosso JSON de produtos (compara se o nome inclui o que foi digitado)
    const produtosFiltrados = listaProdutos.filter(produto => normalizarBusca(produto.nome).toLowerCase().includes(textoDigitado));
    // Mostra os resultados na tela em formato de div
    exibirResultadosNaTela(produtosFiltrados);
});
// Função que cria as divs para cada resultado encontrado
function exibirResultadosNaTela(produtos) {
    // Se não achar nada, mostra um aviso
    if (produtos.length === 0) {
        caixaResultados.innerHTML = `<div class="item-resultado">Nenhum produto encontrado</div>`;
        return;
    }

    // Para cada produto encontrado, criamos uma <div> usando .map() e .join('')

    caixaResultados.innerHTML = produtos.map(produto => { const item =separarNomeEmbalagem(produto.nome)
    
        return `
        <div class="item-resultado" onclick="selecionarProduto('${item.nome}', ${produto.preco})">
            <div class="produto-nome"><strong>${item.nome}</strong></div>
            <div class="produto-detalhes">
                <span class="badge-embalagem">${item.embalagem||produto.embalagem}</span> 
                <span class="produto-preco">R$ ${Number(produto.preco||0).toFixed(2)}</span>
            </div>
        </div>
        
    `
    }
    ).join('')


}



const campoBusca = document.querySelector('.campo')
inputBusca.addEventListener('focus', () => {
    campoBusca.classList.add('expandido')
})

// BUSCAR COM ENTER=============================================
function executarBusca() {
    const termoPesquisado = normalizarBusca(inputBusca.value)

    if (termoPesquisado === "") return;
const produtoEncontrado = listaProdutos.find(produto => normalizarBusca(produto.nome).includes(termoPesquisado));
//ESSA POURA ESTA MODIFICADA LOHO ACIMA DESSA LINHA===================================================================
    if (produtoEncontrado) {
        selecionarProduto(produtoEncontrado.nome, produtoEncontrado.preco);
    } else {
        alert("produto nao encontrado")
    }
}
// Essa mizeria faz parte da busca com o enter==================

botaoBuscar.addEventListener('click', executarBusca);
inputBusca.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {

        e.preventDefault();
        executarBusca()
    }
})
//==============================================================


function selecionarProduto(nome, preco) {
    inputBusca.value = nome;//joga o nome no input
    caixaResultados.innerHTML = "";

    // 1. Pega o painel da calculadora lá no HTML
    const painelCalculadora = document.getElementById('painel-calculadora');

    // 2. Tira a classe que esconde e coloca a classe que o torna visível
    painelCalculadora.classList.remove('painel-escondido');
    painelCalculadora.classList.add('painel-visivel');

    // 3. Preenche os textos de lá com os dados vindos do JSON
    document.getElementById('calc-nome-produto').textContent = nome;
    document.getElementById('calc-preco-ceasa').textContent = preco.toFixed(2);

    console.log(`Produto pronto para cálculo: ${nome}  R$ ${preco}`);

    precoProdutoSelecionado = preco;
    calcularMargem()
    calcularProdutor()

  
}
//CALCULADORA DO REVENDEDOR==================================
function calcularMargem() {

    // 1. Pega os valores digitados nos inputs e transforma em número (Number)
    // O "|| 0" evita erro caso o usuário apague o campo e deixe vazio
    const quantidade = Number(document.getElementById('calc-quantidade').value) || 0;
    const frete = Number(document.getElementById('calc-frete').value) || 0;

    const tipoFrete = document.getElementById('calc-tipo-frete').value;

    const margem = Number(document.getElementById('calc-margem').value) || 0;

    // 2. Faz as contas básicas
 let freteTotal = 0;
    if (tipoFrete === 'caixa') {
        freteTotal = frete * quantidade;
    } else {
        freteTotal = frete;
    }

    const custoTotal = (precoProdutoSelecionado * quantidade)+ freteTotal;

    const custoUnitario = quantidade > 0 ? (custoTotal / quantidade) : 0;
    const vendaTotal = custoTotal + (custoTotal * (margem / 100));
    const lucroLiquido = vendaTotal - custoTotal;

   

    // 3. Atualiza os textos na tela com 2 casas decimais
    document.getElementById('res-custo-total').textContent = custoTotal.toFixed(2);
    document.getElementById('res-custo-unitario').textContent = custoUnitario.toFixed(2);
    document.getElementById('res-venda-total').textContent = vendaTotal.toFixed(2);
    document.getElementById('res-lucro').textContent = lucroLiquido.toFixed(2);
}
//CALCULADORA DO PRODUTO=====================================
function calcularProdutor() {

    const quantidadeCaixas = Number(document.getElementById('prod-quantidade').value) || 0;
    // const precoVendas = Number(document.getElementById('prod-preco-venda').value) ||0;
    const custoProducao = Number(document.getElementById('prod-custo-caixa').value) || 0;

    const tipoFrete = document.getElementById('prod-tipo-frete').value;

    const custoFrete = Number(document.getElementById('prod-frete').value) || 0;
    const custoComissao = Number(document.getElementById('prod-comissao').value) || 0;

    // passo 2
 let freteTotal = 0;
    if (tipoFrete === 'caixa') {
        freteTotal = custoFrete * quantidadeCaixas;
    } else {
        freteTotal = custoFrete;
    }

    const ganhoBruto = precoProdutoSelecionado * quantidadeCaixas;
    const custoCaixa = quantidadeCaixas * custoProducao;

    //vai ser o custo da produção entao ela diminui do valor geral  
    const custoTaxa = ganhoBruto * (custoComissao / 100)
    const despesasTotais = custoCaixa + freteTotal + custoTaxa;
    const lucroLiquido = ganhoBruto - despesasTotais

   
    // 3 passo
    document.getElementById('res-prod-bruto').textContent = ganhoBruto.toFixed(2);
    document.getElementById('res-prod-custos').textContent = despesasTotais.toFixed(2);
    document.getElementById('res-lucro-liquido').textContent = lucroLiquido.toFixed(2);
}

//MUDAR O PERFIL==============================================
function mudarPerfil(perfil) {
    perfilAtual = perfil


    const comprador = document.getElementById('form-comprador');
    const produtor = document.getElementById('form-produtor');
    //BOTOES DE CADA UM
    const botaoComprador = document.getElementById('btn-comprador')
    const botaoProdutor = document.getElementById('btn-produtor')

    if (perfil === 'comprador') {

        comprador.classList.remove('escondido');
        produtor.classList.add('escondido')
        botaoComprador.classList.add('ativo');
        botaoProdutor.classList.remove('ativo');
    } else {
        produtor.classList.remove('escondido');
        comprador.classList.add('escondido');
        botaoComprador.classList.remove('ativo');
        botaoProdutor.classList.add('ativo');
    }
}

// CAMPO PARA MUDAR DE ABA ===========================
function mudarAba(aba){
    const calculadora = document.getElementById('calculadora')
    const historico = document.getElementById('historico')

    if(aba === 'calculadora'){
        calculadora.classList.remove('escondido');
        historico.classList.add('escondido');
    }else{
        calculadora.classList.add('escondido')
        historico.classList.remove('escondido')
        renderizarCargas()
    }
}

function renderizarCargas(){
const listaContainer= document.getElementById('lista-cargas-salvas');
const spanTotalAcumulado=document.getElementById('total-acumulado');

if(minhasCargas.length === 0){
    listaContainer.innerHTML ="<p> Nenhuma carga salva ainda.</p>"
    spanTotalAcumulado.textContent = "0.00"
    return;
}
let somaLucro =0;
minhasCargas.forEach(carga => {somaLucro+=carga.lucro;
})
spanTotalAcumulado.textContent=somaLucro.toFixed(2);

listaContainer.innerHTML=minhasCargas.map(carga=>{
const dataFormatada = carga.data.split('-').reverse().join('/');
const classeLucro = carga.lucro>=0?'lucro-positivo': 'lucro-negativo';
return(`<div class = "card-carga"> 

     <p>${dataFormatada}</p>
    <p>Perfil: ${carga.perfil}</p>
    <p>Carga de: ${carga.produto}</p>
   
    <p>Quantidade de caixas/maços: ${carga.quantidade}</p>
    <p>Gasto total: ${carga.gasto.toFixed(2)}</p>
    
    <span class="${classeLucro}">Lucro R$ ${carga.lucro.toFixed(2)}</span>

    <button type="button" onclick="excluirCarga(${carga.id})">Excluir</button>

    </div>
    `)
    }).join('')


    
}
 function excluirCarga(id){
    minhasCargas = minhasCargas.filter(carga => carga.id !== id);
    localStorage.setItem('agrolucro_cargas', JSON.stringify(minhasCargas));
    renderizarCargas()
 }


function salvarCarga(){
const dataEntrega = document.getElementById('data-entrega').value
if (!dataEntrega){
    alert('selecione a data da entrega')
    return;

}

let qtd = 0;
let gastoTotal = 0;
let lucro = 0;

if(perfilAtual==='comprador'){
    qtd = Number(document.getElementById('calc-quantidade').value);

    gastoTotal= Number(document.getElementById('res-custo-total').textContent)

    lucro= Number(document.getElementById('res-lucro').textContent);
} else{
     qtd = Number(document.getElementById('prod-quantidade').value);

    gastoTotal= Number(document.getElementById('res-prod-custos').textContent)

    lucro= Number(document.getElementById('res-lucro-liquido').textContent);
}
const novaCarga = {
    id: Date.now(),
    perfil: perfilAtual === 'comprador' ? 'Comprador' : 'Produtor',
    produto: document.getElementById('calc-nome-produto').textContent,
    data: dataEntrega,
    quantidade: qtd,
    gasto: gastoTotal,
    lucro: lucro
};

minhasCargas.push(novaCarga);
    localStorage.setItem('agrolucro_cargas', JSON.stringify(minhasCargas));
    alert("Carga salva com sucesso!");

}

function separarNomeEmbalagem(textoCompleto){
const padraoEscrita = /^([A-ZÀ-Ú0-9\s/.-]+?)([a-z]{1,4}\s*\d*\w*)$/
const match = textoCompleto.match(padraoEscrita)



 if (match === null) {
    
return { nome: textoCompleto.trim().replace(/([A-ZÀ-Ú]{3,})\1/g, '$1').replace(/\s+/g, ' '), embalagem: "" };

  } else {

   let nomeLimpo = match[1].trim().replace(/([A-ZÀ-Ú]{3,})\1/g, '$1').replace(/\s+/g, ' ');
    return {nome: nomeLimpo, embalagem: match[2].trim()};
  }
 
}


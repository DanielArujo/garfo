# Algoritmo do Garfo: como está e o que falta provar

Versão da régua: `0.1-provisoria`. O caminho inteiro funciona, mas os números ainda
não foram validados com dados. Este arquivo é o ponto de partida da revisão.

## Como funciona hoje

1. **Olhos** (`DetectorDeRosto.kt`): o MediaPipe acha o rosto e a região do cabelo no
   próprio aparelho e sugere 8 pontos. A pessoa confere e arrasta se precisar.
2. **Medidas** (`medidas.js`): três proporções e um ângulo, sem efeito da inclinação da
   cabeça nem do tamanho da foto: altura/largura, testa/maçãs, maxilar/maçãs e ângulo
   do maxilar.
3. **Formato** (`classificarRosto`): compara com 7 formatos típicos e devolve uma mistura
   com pesos. Quando dois formatos empatam, o app diz que o rosto está entre os dois.
4. **Cortes** (`recomenda.js`): as medidas viram necessidades (mais topo, menos lateral...)
   e cada corte recebe nota por efeito visual, tipo de fio, rotina e comprimento.
5. **Motivos**: saem da própria conta da nota. O app só explica o que pesou de verdade.

## O que ainda é palpite

| Item | Onde está | Situação |
|---|---|---|
| Média e variação das medidas | `REGUA` | Estimativa. Falta medir com os mesmos pontos, em rostos variados |
| Posição dos 7 formatos | `FORMATOS` | Definida por descrição de visagismo, não por rostos rotulados |
| Pesos rosto e corte | `necessidades` | Regra de visagismo. Falta avaliação de profissionais |
| Efeitos, fio e minutos por corte | `CORTES` | Estimativa. Falta revisão de barbeiros e cabeleireiros |
| Tipo de fio | Perguntas | A pessoa escolhe entre 8 desenhos. Não há detecção pela foto |
| Linha do cabelo escondida | `SEM_LINHA` | Estimativa. O app pede para conferir |

## Perguntas da pesquisa

1. **Formato do rosto:** quais bases de rostos rotulados existem, com que licença, e o
   quanto os próprios especialistas concordam entre si? Essa concordância é o teto.
2. **Distorção da selfie:** quanto a distância da câmera muda as proporções e como corrigir?
3. **Tipo de fio pela foto:** dá para medir cacho em selfie comum ou é preciso uma foto de
   perto de uma mecha? Quais bases cobrem bem os fios cacheados e crespos?
4. **Igualdade:** o acerto precisa ser medido por tom de pele, tipo de fio, idade e gênero,
   e não só na média geral.
5. **Recomendação:** como montar um teste cego em que profissionais avaliem os cortes?
6. **Simulação realista:** o que roda no aparelho e o que exigiria enviar a foto?

## Como trocar uma parte

Cada etapa é uma função separada. Dá para trocar `classificarRosto` ou `necessidades`
sem mexer nas telas. Os testes em `testes/` seguram o comportamento esperado.

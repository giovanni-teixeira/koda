# Trilha 2: Programação do Zero — Matriz de Conhecimento

---

# pz-m1 — Pensamento Computacional (sem código)

## Objetivo de aprendizagem
Resolver problemas por meio da decomposição, identificação de padrões, abstração e construção de algoritmos finitos com fluxogramas, sem necessidade de sintaxe de código.

## Eixo curricular / competências
- **BNCC Computação:** Pensamento Computacional (Habilidades EM13CO01 a EM13CO04: decomposição de problemas, identificação de padrões e representação algorítmica).
- **Diretrizes SBC:** Algoritmos desplugados e lógica formal.

## Conceitos-chave
- **Algoritmo:** Sequência finita e ordenada de instruções para resolver um problema.
- **Decomposição:** Quebrar um problema grande em partes menores e simples.
- **Padrão:** Regularidades identificáveis que permitem automatizar e reutilizar passos.
- **Fluxograma:** Representação visual de algoritmos (retângulos para ações, losangos para decisões).

## Equívocos comuns de iniciante
- "Programar é sentar e sair digitando código na hora." → *whyWrong:* Sem planejar a lógica e o fluxo antes, o programa fica cheio de bugs.
- "Computadores conseguem adivinhar o que você pensou." → *whyWrong:* Máquinas executam estritamente o que foi instruído.

## Fontes
- **Computação Desplugada (CS Unplugged):** Universidade de Canterbury (Tier B).
- **BNCC Computação:** Parecer CNE/CEB 2/2022 (Tier A).
- **Revisão:** 2026-11-06 · Revisor: Equipe Pedagógica Coditec · Próxima revisão: 2027-11-06.

---

# pz-m2 — Conhecendo o Ambiente

## Objetivo de aprendizagem
Compreender a ordem canônica do ambiente: console (onde o programa fala), comando (`console.log`), linha de código (parênteses, aspas e ponto e vírgula), saída e terminal conceitual.

## Eixo curricular / competências
- **BNCC Computação:** Pensamento Computacional e Mundo Digital.
- **Regra Pedagógica Mandatória:** Apresentar obrigatoriamente **console**, **comando**, **linha**, **saída** e **terminal** nesta sequência antes de qualquer exercício prático.

## Conceitos-chave
- **Console:** Painel de texto do desenvolvedor para acompanhar saídas e avisos de erro.
- **Comando:** A instrução de ação dada à linguagem (`console.log()`).
- **Anatomia da Linha:** Comando + Parênteses que abraçam a mensagem + Aspas de texto + Ponto e vírgula.
- **Comentários (`//`):** Bilhetes para humanos que a máquina pula e não executa.
- **Terminal:** Interface de linha de comando para interagir diretamente com o sistema operacional.

## Equívocos comuns de iniciante
- "As aspas aparecem na tela quando o console imprime." → *whyWrong:* As aspas delimitam o texto no código; o console imprime apenas a mensagem limpa.
- "Comentários com // mudam a velocidade do aplicativo." → *whyWrong:* Comentários são descartados pelo interpretador.

## Fontes
- **MDN Web Docs:** Console API e Sintaxe Básica de JavaScript (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Técnica Coditec · Próxima revisão: 2027-11-06.

---

# pz-m3 — Variáveis e Tipos

## Objetivo de aprendizagem
Armazenar dados na memória com `let`, operar números (`+`, `-`, `*`, `/`), manipular textos (strings e concatenação), trabalhar com booleans (`true`/`false`) e adotar `const` e camelCase.

## Eixo curricular / competências
- **BNCC Computação:** Pensamento Computacional (Manipulação de variáveis e tipos de dados primitivos).

## Conceitos-chave
- **Variável (`let`):** Caixa com etiqueta na memória que guarda um valor que pode mudar.
- **Constante (`const`):** Caixa cujo valor é permanente e não pode ser reatribuído.
- **Tipos Primitivos:** Number (números puros), String (textos entre aspas) e Boolean (`true`/`false`).
- **camelCase:** Padrão de escrita de identificadores (`dataDeNascimento`).

## Equívocos comuns de iniciante
- "Colocar '10' com aspas permite somar com outro número." → *whyWrong:* Números entre aspas viram texto; o operador `+` fará concatenação ("10" + 5 = "105") em vez de soma aritmética.
- "Preciso escrever a palavra 'let' toda vez que for mudar o valor da variável." → *whyWrong:* `let` só é usado ao criar a variável; para atualizar, usa-se apenas `nome = novoValor`.

## Fontes
- **ECMA-262 (ECMAScript 2024 Specification):** Seção 6 e 13 (Tipos primitivos e declarações léxicas) (Tier A).
- **MDN Web Docs:** JavaScript Guide — Grammar and types (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Técnica Coditec · Próxima revisão: 2027-11-06.

---

# pz-m4 — Estruturas de Condição

## Objetivo de aprendizagem
Controlar o fluxo de execução com `if`, `else`, `else if`, operadores de comparação (`===`, `!==`, `>`, `<`, `>=`, `<=`) e operadores lógicos (`&&`, `||`).

## Conceitos-chave
- **if / else:** Executa blocos de código mutuamente exclusivos com base em testes booleanos.
- **Igualdade Estrita (`===`):** Compara valor e tipo sem conversões implícitas perigosas.
- **Operador E (`&&`):** Exige que todas as condições sejam verdadeiras.
- **Operador OU (`||`):** É satisfeito se pelo menos uma condição for verdadeira.

## Equívocos comuns de iniciante
- "Usar um igual (=) dentro do if para checar se dois números são iguais." → *whyWrong:* Um igual faz atribuição de valor; para comparar, usam-se três iguais (`===`).
- "O else roda junto com o if se os dois forem verdadeiros." → *whyWrong:* `if` e `else` são caminhos alternativos e nunca rodam ao mesmo tempo.

## Fontes
- **MDN Web Docs:** Control flow and conditional statements (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Coditec · Próxima revisão: 2027-11-06.

---

# pz-m5 — Estruturas de Repetição

## Objetivo de aprendizagem
Automatizar iterações usando laços `for` e `while`, evitar e diagnosticar loops infinitos, e acumular valores em variáveis somadoras.

## Conceitos-chave
- **Laço `for`:** Repetição com início, condição de parada e passo unificados (`for (let i = 0; i < N; i++)`).
- **Laço `while`:** Repetição enquanto uma condição for verdadeira.
- **Loop Infinito:** Laço cuja condição nunca se torna falsa, travando a execução. O Koda implementa um timeout de segurança de 2 segundos na sandbox offline.
- **Acumulador:** Variável declarada antes do laço para acumular somas ou contagens sucessivas.

## Equívocos comuns de iniciante
- "Declarar o acumulador dentro do laço com let soma = 0." → *whyWrong:* A cada volta o acumulador é zerado novamente, perdendo a soma das voltas anteriores.

## Fontes
- **MDN Web Docs:** Loops and iteration (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Técnica Coditec · Próxima revisão: 2027-11-06.

---

# pz-m6 — Funções

## Objetivo de aprendizagem
Declarar e invocar funções com `function`, receber parâmetros dinâmicos, devolver resultados com `return` e compreender escopo local versus escopo global.

## Conceitos-chave
- **Função:** Bloco nomeado de instruções reutilizáveis.
- **Parâmetro:** Variável de entrada que personaliza a execução da função.
- **Retorno (`return`):** Instrução que devolve o valor calculado e encerra a função imediatamente.
- **Escopo:** Variáveis criadas dentro da função pertencem exclusivamente a ela e não existem fora.

## Equívocos comuns de iniciante
- "Achar que `console.log()` é a mesma coisa que `return`." → *whyWrong:* `console.log()` apenas exibe uma mensagem na tela; `return` entrega o valor para o programa continuar calculando.

## Fontes
- **MDN Web Docs:** Functions (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Coditec · Próxima revisão: 2027-11-06.

---

# pz-m7 — Listas e Objetos

## Objetivo de aprendizagem
Criar coleções ordenadas (arrays com índice zero), adicionar itens com `.push()`, iterar com `for...of`, modelar entidades do mundo real com objetos `{}` e manipular listas de objetos.

## Conceitos-chave
- **Array (`[]`):** Coleção ordenada onde o primeiro item fica no índice 0 (`lista[0]`).
- **Propriedade `.length`:** Retorna a quantidade total de itens do array.
- **Objeto (`{}`):** Estrutura que agrupa propriedades em pares de chave e valor (`item.preco`).
- **Lista de Objetos:** Estrutura fundamental para catálogos, feeds e tabelas de banco de dados.

## Equívocos comuns de iniciante
- "O primeiro elemento de uma lista fica na posição 1." → *whyWrong:* Na esmagadora maioria das linguagens de programação, a contagem de posições começa no zero.

## Fontes
- **MDN Web Docs:** Indexed collections & Working with objects (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Coditec · Próxima revisão: 2027-11-06.

---

# pz-m8 — Depuração e Boas Práticas

## Objetivo de aprendizagem
Desmistificar mensagens de erro, categorizar falhas em sintaxe, execução e lógica, ler diagnósticos do console (com tradução didática em PT-BR no Laboratório do Koda), aplicar print debugging e manter código limpo e indentado.

## Conceitos-chave
- **Erro de Sintaxe:** O computador não compreende o texto digitado (falta de aspa, parêntese aberto).
- **Erro de Execução (Runtime):** Falha ao tentar realizar uma ação impossível (ex: `ReferenceError` ao ler variável inexistente).
- **Erro de Lógica:** O programa executa sem travar, mas a resposta matemática ou comportamental está incorreta.
- **Indentação:** Espaçamento visual que evidencia a hierarquia de blocos de código.

## Fontes
- **MDN Web Docs:** JavaScript Error Reference (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Coditec · Próxima revisão: 2027-11-06.

---

# pz-m9 — Projeto Final Integrador

## Objetivo de aprendizagem
Planejar, estruturar, codificar e testar um projeto completo (Sistema de Médias Escolares com tratamento de casos de borda: lista vazia, divisão por zero e notas extremas).

## Conceitos-chave
- **Caso de Borda (Edge Case):** Situações extremas onde o algoritmo pode falhar se não tiver guardas defensivas (ex: lista vazia dividida por zero gerando `NaN`).
- **Validação com Testes:** Verificar se o resultado calculado confere com casos de teste pré-definidos.

## Fontes
- **Diretrizes Pedagógicas de Projetos:** CS50 / Code.org (Tier B).
- **Revisão:** 2026-11-06 · Revisor: Equipe Coditec · Próxima revisão: 2027-11-06.

# Sprint 5 — Trilha 2: Programação do Zero (base sólida)

**Objetivo:** levar uma pessoa que nunca programou até conseguir escrever, ler e depurar programas pequenos em JavaScript, com base sólida de lógica.

**Pré-requisito:** Sprint 3 (motor de lição + Laboratório de Código).
**Pode rodar em paralelo com:** Sprint 4.
**Prioridade:** 🟠 Alta

---

## 1. Visão da trilha

| Item | Definição |
|------|-----------|
| **ID** | `programacao-do-zero` |
| **Posição** | 2ª trilha; recomendada após Letramento Digital (não bloqueada) |
| **Público** | Iniciantes absolutos, ensino médio |
| **Pré-requisito** | Nenhum obrigatório; sugerir os módulos 1–5 do Letramento Digital |
| **Linguagem** | JavaScript (executada offline no Laboratório) |
| **Cor** | Roxo (ver `theme/tracks.ts`) |
| **Tamanho** | 9 módulos · ~40 lições · ~6 h no total |
| **Resultado final** | Escrever programas pequenos com variáveis, condições, laços, funções, listas e objetos, e depurar erros comuns |

**Princípios pedagógicos desta trilha**
1. **Lógica antes de sintaxe**: os primeiros módulos quase não têm código.
2. **Ler código antes de escrever**: primeiro prever o resultado, depois completar, só então escrever do zero.
3. **Degraus pequenos**: cada `code_challenge` muda **uma** coisa em relação ao anterior.
4. **Erro é parte**: um módulo inteiro sobre depuração.
5. **Toda palavra técnica é explicada** (console, comando, linha, hash, terminal…).

**Escada de exercícios de código (usar em toda lição de código):**

| Degrau | Tipo | O que o aluno faz |
|--------|------|-------------------|
| 1 | `code_predict` | Lê o código e escolhe o que aparece na saída |
| 2 | `fill_blank` | Completa uma lacuna no código |
| 3 | `order` | Ordena linhas embaralhadas para o programa funcionar |
| 4 | `code_challenge` (starter quase pronto) | Altera 1 linha |
| 5 | `code_challenge` (starter vazio) | Escreve o trecho completo |

---

## 2. Currículo (módulos e lições)

### Módulo 1 — Pensamento computacional (`pz-m1`) — **sem código**

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m1-l1 | O que é programar | Dar instruções precisas a uma máquina; exemplo da receita | múltipla escolha, ordenar |
| pz-m1-l2 | Algoritmo no dia a dia | Passo a passo (trocar pneu, fazer café) | ordenar passos |
| pz-m1-l3 | Decompor problemas | Quebrar um problema grande em partes | ligar pares, múltipla escolha |
| pz-m1-l4 | Padrões e repetição | Reconhecer o que se repete | múltipla escolha |
| pz-m1-l5 | Fluxograma | Início, ação, decisão, fim | completar fluxograma, ordenar |

### Módulo 2 — Conhecendo o ambiente (`pz-m2`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m2-l1 | Seu primeiro programa | O que é código, linguagem, "Olá, mundo" no Laboratório | `code_predict`, `code_challenge` simples |
| pz-m2-l2 | O que é o console | Onde o programa "fala" (saída) | `code_predict` |
| pz-m2-l3 | Como ler uma linha de código | Comando, parênteses, aspas, ponto e vírgula, com **anotações visuais** | ligar pares, `fill_blank` |
| pz-m2-l4 | Comentários | Anotações para humanos (`//`) | `code_predict` |
| pz-m2-l5 | Terminal e comandos (conceito) | O que é terminal, prompt, comando, argumento, saída (explicação visual, sem executar) | ligar pares, múltipla escolha |

> **Obrigatório:** explicar **console**, **comando**, **linha**, **saída** e **terminal** nesta ordem, com esquemas, **antes** de qualquer exercício que use esses termos. (Feedback de teste.)

### Módulo 3 — Variáveis e tipos (`pz-m3`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m3-l1 | Variável: a caixa com etiqueta | `let`, nome e valor | `code_predict`, `fill_blank` |
| pz-m3-l2 | Números e operações | `+ - * / %` | `code_predict`, `code_challenge` |
| pz-m3-l3 | Texto (string) | Aspas, juntar textos | `fill_blank`, `code_challenge` |
| pz-m3-l4 | Verdadeiro ou falso (boolean) | `true`/`false` | múltipla escolha, `code_predict` |
| pz-m3-l5 | Mudando o valor de uma variável | Reatribuir, `+=` | `order`, `code_challenge` |
| pz-m3-l6 | Nomes bons para variáveis | camelCase, nomes claros, `const` | múltipla escolha |

### Módulo 4 — Condições (`pz-m4`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m4-l1 | Tomando decisões: `if` | Condição verdadeira executa o bloco | `code_predict`, `fill_blank` |
| pz-m4-l2 | `if` e `else` | Dois caminhos | `order`, `code_challenge` |
| pz-m4-l3 | Comparações | `== === != > < >= <=` | `code_predict` |
| pz-m4-l4 | `e` e `ou` (`&&`, `||`) | Combinar condições | `code_predict`, `fill_blank` |
| pz-m4-l5 | `else if` | Vários caminhos | `code_challenge` |
| pz-m4-l6 | Mini-projeto: classificador | Ex.: nota → "aprovado/recuperação/reprovado" | `code_challenge` |

### Módulo 5 — Repetição (`pz-m5`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m5-l1 | Por que repetir | Evitar copiar e colar | múltipla escolha |
| pz-m5-l2 | Laço `for` | Início, condição, passo | `code_predict`, `fill_blank` |
| pz-m5-l3 | Laço `while` | Repetir enquanto for verdade | `code_predict`, `code_challenge` |
| pz-m5-l4 | Cuidado com o loop infinito | Como acontece e como evitar | `code_predict`, depuração |
| pz-m5-l5 | Acumuladores e contadores | Somar, contar | `code_challenge` |
| pz-m5-l6 | Mini-projeto: tabuada | `for` + saída formatada | `code_challenge` |

### Módulo 6 — Funções (`pz-m6`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m6-l1 | Função: receita reutilizável | Declarar e chamar | `code_predict`, `fill_blank` |
| pz-m6-l2 | Parâmetros | Entradas da função | `fill_blank`, `code_challenge` |
| pz-m6-l3 | Retorno (`return`) | Saída da função; diferença entre mostrar e devolver | `code_predict`, `code_challenge` |
| pz-m6-l4 | Escopo (noção) | Variável dentro x fora | `code_predict` |
| pz-m6-l5 | Funções que chamam funções | Compor | `code_challenge` |
| pz-m6-l6 | Mini-projeto: calculadora de gorjeta/desconto | Função + condição | `code_challenge` |

### Módulo 7 — Listas e objetos (`pz-m7`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m7-l1 | Listas (arrays) | Guardar vários valores, índice começa em 0 | `code_predict`, `fill_blank` |
| pz-m7-l2 | Adicionar e remover | `push`, `pop`, `length` | `code_challenge` |
| pz-m7-l3 | Percorrendo listas | `for` com lista, `for...of` | `code_challenge` |
| pz-m7-l4 | Objetos | Chave e valor, acessar propriedades | `code_predict`, `fill_blank` |
| pz-m7-l5 | Listas de objetos | Ex.: lista de produtos | `code_challenge` |
| pz-m7-l6 | Mini-projeto: lista de compras | Lista + laço + função | `code_challenge` |

### Módulo 8 — Depuração e boas práticas (`pz-m8`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m8-l1 | Erros são normais | Tipos de erro: sintaxe, execução, lógica | múltipla escolha |
| pz-m8-l2 | Ler a mensagem de erro | Traduzir o que o console diz (em PT-BR no Laboratório) | `code_predict` |
| pz-m8-l3 | Caçando bugs | Achar a linha com erro | "ache o bug" (`code_challenge`) |
| pz-m8-l4 | Testar com `console.log` | Imprimir para entender | `code_challenge` |
| pz-m8-l5 | Código legível | Indentação, nomes, comentários úteis | múltipla escolha, `order` |

### Módulo 9 — Projeto final (`pz-m9`)

| ID | Lição | Ideias-chave | Exercícios |
|----|-------|--------------|------------|
| pz-m9-l1 | Planejando o projeto | Escolher 1 de 3 projetos e fazer o fluxograma | ordenar |
| pz-m9-l2 | Construindo (parte 1) | Estrutura e variáveis | `code_challenge` guiado |
| pz-m9-l3 | Construindo (parte 2) | Lógica e funções | `code_challenge` guiado |
| pz-m9-l4 | Testando e melhorando | Casos de teste | `code_challenge` |
| pz-m9-l5 | Revisão da trilha e próximos passos | O que aprendi, para onde ir | resumo + Caderno |

**Opções de projeto final:** (a) jogo de adivinhar o número (comparações + laço), (b) calculadora de média escolar, (c) lista de tarefas simples. O mesmo passo a passo guiado para as 3.

---

## 3. Requisitos técnicos específicos da trilha

- [ ] **3.1** Todo `code_challenge` tem **pelo menos 3 testes**, incluindo 1 caso de borda (valor zero, lista vazia, texto vazio).
- [ ] **3.2** Todo `code_challenge` tem `solution` no JSON (para o conteúdo ser verificável) e **o validador de conteúdo executa a solução contra os testes na build**. Se algum teste falhar, a build falha.
- [ ] **3.3** O `starterCode` roda sem erro de sintaxe (quando o objetivo não é corrigir sintaxe).
- [ ] **3.4** Feedback de teste falho em PT-BR que **não** revela a solução (ex.: "Seu código imprimiu `7`, mas o esperado era `10`. Confira o valor inicial da variável.").
- [ ] **3.5** O Laboratório de Código (aba livre) abre com **exemplos prontos** por módulo, para o aluno explorar.
- [ ] **3.6** Persistir o código do aluno por exercício (se sair e voltar, o código continua).
- [ ] **3.7** Botão "Restaurar código inicial".
- [ ] **3.8** Teclado auxiliar de símbolos (ver Sprint 3 §7.6) ativo em todos os `code_challenge`.

---

## 4. Entregáveis de conteúdo

Iguais aos do Sprint 4 §3, mais:

- [ ] Esquemas visuais para **console**, **linha de código**, **terminal**, **variável (caixa)**, **laço** e **função** (SVG/WebP leve em `assets/programacao-do-zero/`).
- [ ] Glossário da trilha acessível pelo Caderno ("Palavras novas"), com todos os termos explicados.
- [ ] Mini-revisão ao final de cada módulo (5 questões, misturando `code_predict` e múltipla escolha).

## 5. Ordem de produção recomendada

1. Módulos **1, 2 e 3** → teste de formato com iniciantes (**principalmente a explicação de console/terminal**).
2. Módulos **4 e 5**.
3. Módulos **6 e 7**.
4. Módulos **8 e 9**.

> Núcleo mínimo para o 1º teste: **Módulos 1 a 5** (≈ 28 lições). Os módulos 6 a 9 entram na rodada seguinte.

---

## 6. Critérios de aceite da trilha

- [ ] 9 módulos, ~40 lições, todas passando no `validate:content` (inclusive execução das soluções).
- [ ] Nenhum exercício aparece antes da explicação do conceito.
- [ ] Todo termo técnico (console, comando, hash, linha de terminal, etc.) é explicado antes do 1º uso.
- [ ] Nenhuma pista entrega a resposta.
- [ ] Testada por **3 iniciantes absolutos**: conseguem concluir os Módulos 1–5 sem ajuda externa.
- [ ] Laboratório executa tudo em Modo Avião, com timeout de loop infinito funcionando.

---

## 7. Observação sobre Python e Full Stack

Os conteúdos antigos de Python e Full Stack **não entram nesta versão** (feature flag desligada, Sprint 1 / D4). Mantê-los no repositório em `content/legacy/` para reaproveitar depois, **sem** carregá-los no bundle de produção.

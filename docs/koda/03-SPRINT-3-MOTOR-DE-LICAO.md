# Sprint 3 — Motor de Lição e Qualidade Pedagógica

**Objetivo:** toda lição ensina antes de cobrar; pistas guiam sem entregar a resposta; feedback é claro; o resumo vai útil para o Caderno; sem vidas.

**Pré-requisito:** Sprints 1 e 2.
**Prioridade:** 🟠 Alta — **este sprint define o formato do conteúdo que os Sprints 4 e 5 vão produzir.**

---

## 1. Estrutura obrigatória de toda lição

Toda lição segue **cinco blocos**, nesta ordem (5 a 10 min no total):

| Bloco | Telas | Função |
|-------|-------|--------|
| 1. **Gancho** | 1 | Situação real do dia a dia que motiva o tema |
| 2. **Explicação** | 2–4 | Teoria curta, uma ideia por tela, com exemplo |
| 3. **Exemplo guiado** | 1–2 | Mostra o conceito funcionando (e, em código, o resultado) |
| 4. **Prática** | 4–7 | Exercícios, dos mais fáceis aos mais difíceis |
| 5. **Resumo** | 1 | Síntese de 3–5 pontos + botão "Salvar no Caderno" |

Regras:
- **Nenhum exercício aparece antes** do conceito ter sido explicado em tela anterior.
- Cada tela de explicação: **máx. ~60 palavras**, 1 ideia, de preferência com imagem/ilustração/esquema.
- Todo **jargão** (console, hash, comando, terminal, variável, função…) é **definido na 1ª vez em que aparece**, em linguagem simples, com um exemplo do cotidiano.
- Para o terminal/console: tela explicando **o que é**, **como ler uma linha** (prompt, comando, argumentos, saída) com anotações visuais, **antes** de qualquer exercício.

### 1.1 Tarefas

- [ ] **1.1.1** Implementar renderizadores para os tipos de passo (abaixo).
- [ ] **1.1.2** Barra de progresso da lição calculada sobre **todos** os passos (teoria + prática).
- [ ] **1.1.3** Permitir **voltar** uma tela de teoria (botão ←), mas **não** voltar para exercício já respondido.
- [ ] **1.1.4** **Retomada:** se o usuário sair no meio, ao voltar ele continua do último passo salvo (`lastStepIndex`).
- [ ] **1.1.5** Validar no schema que nenhuma lição começa com exercício e que toda lição tem ≥ 2 telas de teoria.

---

## 2. Schema de conteúdo (contrato com quem escreve as lições)

```ts
type Lesson = {
  id: string;                 // ex: "ld-m3-l2"
  moduleId: string;
  title: string;
  estimatedMinutes: 5 | 6 | 7 | 8 | 9 | 10;
  objective: string;          // "Ao final, você vai saber..."
  steps: Step[];
  summary: { bullets: string[]; notebookText: string };
};

type Step = TheoryStep | ExerciseStep;

type TheoryStep = {
  type: 'theory';
  title?: string;
  body: string;               // texto curto, aceita **negrito**
  image?: string;             // asset local
  callout?: { kind: 'tip' | 'warning' | 'jargon'; text: string }; // jargon = "Palavra nova"
  codeExample?: { code: string; output?: string; annotations?: {line:number; note:string}[] };
};

type ExerciseStep =
  | { type: 'multiple_choice'; id: string; question: string; options: Option[]; correctId: string; hints: [string, string?, string?]; explanation: string }
  | { type: 'true_false';      id: string; statement: string; answer: boolean; hints: [string, string?, string?]; explanation: string }
  | { type: 'order';           id: string; prompt: string; items: string[]; correctOrder: number[]; hints: [string, string?, string?]; explanation: string }
  | { type: 'match';           id: string; prompt: string; pairs: {left:string; right:string}[]; hints: [string, string?, string?]; explanation: string }
  | { type: 'fill_blank';      id: string; prompt: string; template: string; blanks: string[][]; hints: [string, string?, string?]; explanation: string }
  | { type: 'code_predict';    id: string; code: string; question: string; options: Option[]; correctId: string; hints: [string, string?, string?]; explanation: string }
  | { type: 'code_challenge';  id: string; prompt: string; starterCode: string; tests: CodeTest[]; hints: [string, string?, string?]; solution: string; explanation: string };

type Option = { id: string; text: string; whyWrong?: string }; // whyWrong = feedback específico por alternativa errada
type CodeTest = { description: string; run: string; expect: string | number | boolean };
```

### Tarefas
- [ ] **2.1** Implementar tipos + validação **zod** + script `validate:content` (ver Sprint 1 §3.3).
- [ ] **2.2** Regras extras do validador:
  - `hints[0]` obrigatório em todo exercício; `hints[1]` e `[2]` recomendados.
  - **Falha** se qualquer dica contiver a resposta correta literal (comparação por texto normalizado).
  - Todo `multiple_choice` com `whyWrong` em **todas** as alternativas erradas.
  - Máx. 4 opções; textos ≤ 80 caracteres por opção.
- [ ] **2.3** Documentar o schema em `docs/CONTEUDO.md` com 1 lição-exemplo completa de cada trilha.

---

## 3. Sistema de pistas (substitui "Orientação Socrática")

**Problema:** as pistas entregavam a resposta literal.

### Regras pedagógicas
Cada exercício tem **até 3 níveis de pista**, escritos à mão:

| Nível | Função | Exemplo (pergunta: "Qual extensão indica uma imagem?") |
|-------|--------|---------|
| 1 | **Reorienta** — lembra o conceito, sem citar a resposta | "Pense no que o computador precisa saber para abrir o arquivo com o programa certo." |
| 2 | **Estreita** — elimina caminhos ou dá um critério | "A extensão fica depois do ponto no nome do arquivo. Qual delas você costuma ver em fotos?" |
| 3 | **Quase lá** — aponta onde olhar, **ainda sem dizer a resposta** | "Duas das opções são de documentos. Das outras duas, qual lembra 'foto'?" |

Depois da 3ª pista ou de **2 erros**, o usuário pode tocar em **"Ver explicação"**, que mostra a resposta **com a explicação do porquê** (e conta como "resposta com ajuda" para o progresso, sem punição).

### Tarefas
- [ ] **3.1** Botão **"💡 Me dê uma pista"** (abaixo da pergunta, secundário, não compete com o botão principal).
- [ ] **3.2** Cada toque revela a **próxima** pista (1 → 2 → 3). Mostrar contador "Pista 1 de 3".
- [ ] **3.3** Pistas são **100% offline**, vindas do JSON.
- [ ] **3.4** Registrar uso de pistas por exercício (para estatística e para o admin ver quais exercícios precisam melhorar).
- [ ] **3.5** Sem penalidade: usar pista **não** tira pontos nem vidas. (Opcional: bônus de XP menor.)
- [ ] **3.6** Remover completamente a "Orientação Socrática", "dica didática" e qualquer chamada a IA em tempo de execução.

**Critérios de aceite**
- Auditoria manual de 100% das pistas: **nenhuma** contém a resposta literal.
- O usuário nunca fica sem caminho: após esgotar pistas há "Ver explicação".

---

## 4. Qualidade dos textos (fim do texto "robótico")

**Decisão D6:** nada de texto de IA em tempo de execução. Todo texto é **escrito e revisado por humano**.

### 4.1 Guia de estilo (colar em `docs/GUIA-DE-ESTILO.md` e seguir)

1. Escrever como se explicasse a um colega de **15 anos** que nunca viu o assunto.
2. Frases de até ~20 palavras. Voz ativa. Verbos concretos.
3. **Exemplo antes de definição formal.** Ex.: "Variável é como uma caixa com etiqueta" antes de "espaço na memória".
4. Evitar: "é importante ressaltar", "vale destacar", "em suma", "dessa forma", "outrossim", listas de 3 adjetivos, excesso de travessões.
5. Um conceito por tela. Um jargão novo por vez.
6. Tom: acolhedor, direto, sem infantilizar e sem ironia.
7. Erro é normal: feedback de erro **explica**, não julga. ("Quase! Repare que...", nunca "Errado.")
8. Usar situações brasileiras e cotidianas (Pix, WhatsApp, celular, boleto, bolsa família, golpe do falso suporte).
9. Todo texto passa por **revisão de um 2º leitor** (idealmente alguém do público-alvo) antes de entrar.

### 4.2 Feedback pós-resposta
- **Acerto:** 1 frase de reforço + (se útil) 1 frase com o "porquê". Evitar elogio vazio repetido; variar mensagens.
- **Erro:** usar `whyWrong` da alternativa escolhida (específico) + convite para tentar de novo. Nunca mostrar só "Errado".
- **Mensagens variadas:** pool de 5–8 frases de acerto e de erro, escolhidas aleatoriamente, **sem repetir** consecutivamente.

### 4.3 Tarefas
- [ ] **4.3.1** Criar `docs/GUIA-DE-ESTILO.md`.
- [ ] **4.3.2** **Auditoria de conteúdo existente:** exportar todos os textos atuais (dica didática, resumos, orientações) para uma planilha; marcar **manter / reescrever / apagar**. Tudo gerado por IA e não revisado vira "reescrever".
- [ ] **4.3.3** Implementar o pool de mensagens de feedback em `i18n/feedback.ts`.

---

## 5. Resumo da lição → Caderno

**Problema:** o resumo era raso e confuso.

### Formato do resumo (escrito no JSON, não gerado)

```
Título da lição

O que você aprendeu
• Ponto 1 (1 frase)
• Ponto 2
• Ponto 3 (máx. 5)

Palavras novas
• termo — definição em 1 linha

Para lembrar
• 1 dica prática ou exemplo curto
```

### Tarefas
- [ ] **5.1** Última tela da lição: mostra o resumo + botões **"Salvar no Caderno"** e **"Concluir lição"**.
- [ ] **5.2** "Salvar no Caderno" cria uma nota **editável** com título da lição, data e trilha (cor da trilha).
- [ ] **5.3** Evitar duplicatas: se já salvou, botão vira "Salvo ✔" (com opção de abrir a nota).
- [ ] **5.4** Caderno: manter funcionamento atual (ponto positivo do teste) + organizar notas por trilha/módulo + busca simples.
- [ ] **5.5** Garantir que o Caderno funcione em Modo Avião e persista após kill.

**Critérios de aceite**
- Resumo tem no máximo ~120 palavras e é compreensível para um iniciante (validar com 3 pessoas do público-alvo).

---

## 6. Remoção do sistema de vidas

- [ ] **6.1** Remover UI de vidas (corações, contador, tela de "sem vidas", timers de recarga).
- [ ] **6.2** Remover lógica e persistência (`lives`, `lastLifeLostAt`, regeneração) e **migrar/limpar** dados antigos.
- [ ] **6.3** Erro agora significa **tentar de novo** com feedback explicativo, sem bloqueio.
- [ ] **6.4** Substituir a mecânica de motivação por **positivos**:
  - **Sequência de dias** (streak) com tolerância ("congelar" 1 dia por semana, opcional).
  - **Pontos (XP)** por lição concluída e por acerto de 1ª tentativa.
  - **Selo de módulo** ao concluir.
  - **Meta diária simples** (1 lição/dia), configurável.
- [ ] **6.5** Nunca bloquear o aprendizado por erro. Nenhuma tela do app pode impedir o usuário de seguir por ter errado.

**Critérios de aceite**
- `grep -ri "lives\|vidas\|heart"` não retorna nada no código de produção.
- Errar 10 vezes seguidas não impede continuar.

---

## 7. Laboratório de Código (base para o Sprint 5)

- [ ] **7.1** Executar JS **dentro de um sandbox** (sem `eval` direto na thread da UI). Opções: WebView isolada offline com `postMessage`, ou interpretador JS embarcado (avaliar `quickjs`/`sval`/equivalente compatível com Expo).
- [ ] **7.2** **Timeout de 2 s** por execução para evitar loop infinito travando o app. Mensagem amigável: "Seu código demorou demais. Será que há um loop sem fim?"
- [ ] **7.3** Capturar `console.log` e exibir na área de saída; erros de sintaxe/execução mostrados em **português simples** com a linha ("Na linha 3: parece que falta fechar um parêntese").
- [ ] **7.4** Mapa de erros comuns (`ReferenceError`, `SyntaxError`, `TypeError`) → mensagens didáticas em PT-BR.
- [ ] **7.5** Executar os `tests` do `code_challenge` e mostrar quais passaram/falharam, **sem revelar a solução**.
- [ ] **7.6** Teclado de símbolos auxiliar acima do teclado (`{ } ( ) [ ] ; " ' = + - * /`) para facilitar digitar código no celular.
- [ ] **7.7** Funciona 100% em Modo Avião (nenhuma chamada de rede).

---

## Checklist final do Sprint 3

- [ ] Estrutura de 5 blocos implementada e validada (§1)
- [ ] Schema + validador de conteúdo (§2)
- [ ] Sistema de pistas em 3 níveis, sem dar a resposta (§3)
- [ ] Guia de estilo + auditoria de textos + pool de feedback (§4)
- [ ] Resumo → Caderno (§5)
- [ ] Vidas removidas por completo (§6)
- [ ] Laboratório com sandbox, timeout e erros em PT-BR (§7)

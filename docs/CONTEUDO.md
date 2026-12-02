# Especificação de Conteúdo e Contrato de Schema do Koda

Este documento define o formato oficial dos arquivos de lições do app Koda (`src/data/coursesData.ts` e arquivos modulares em `content/`). Todo o conteúdo do Koda é estático, desacoplado do motor de renderização e validado estritamente por Zod (`scripts/validateContent.ts`).

---

## 1. Estrutura Canônica de uma Lição

Toda lição segue o fluxo obrigatório de 5 blocos:
1. **Gancho:** Contextualização prática do dia a dia.
2. **Explicação:** 2 a 4 telas curtas de teoria (máx. ~60 palavras por tela).
3. **Exemplo Guiado:** Demonstração do conceito em funcionamento.
4. **Prática:** Exercícios progressivos (múltipla escolha, preenchimento, ordenação, desafio de código).
5. **Resumo:** Síntese final com botões de salvar no Caderno e concluir.

```typescript
type Lesson = {
  id: string; // Ex: "ld-m1-l1" ou "pz-m1-l2"
  moduleId: string; // Ex: "ld-m1"
  title: string;
  estimatedMinutes: 5 | 6 | 7 | 8 | 9 | 10;
  objective: string; // "Ao final, você vai saber..."
  steps: Step[];
  summary: {
    bullets: string[];
    notebookText: string;
  };
};

type Step = TheoryStep | ExerciseStep;
```

---

## 2. Tipos de Passo (Passos Didáticos)

### 2.1 Passo Teórico (`TheoryStep`)

```typescript
type TheoryStep = {
  type: 'theory';
  title?: string;
  body: string; // Aceita formatação com **negrito** e `código`
  image?: string; // Caminho do asset local (opcional)
  callout?: {
    kind: 'tip' | 'warning' | 'jargon'; // 'jargon' = "Palavra nova"
    text: string;
  };
  codeExample?: {
    code: string;
    output?: string;
    annotations?: { line: number; note: string }[];
  };
};
```

---

### 2.2 Passos Práticos (`ExerciseStep`)

```typescript
type ExerciseStep =
  | MultipleChoiceStep
  | TrueFalseStep
  | OrderStep
  | MatchStep
  | FillBlankStep
  | CodePredictStep
  | CodeChallengeStep;

// 1. Múltipla Escolha
type MultipleChoiceStep = {
  type: 'multiple_choice';
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    whyWrong?: string; // Obrigatório para alternativas incorretas!
  }[];
  correctId: string;
  hints: [string, string?, string?]; // Pistas progressivas em 3 níveis
  explanation: string;
};

// 2. Verdadeiro ou Falso
type TrueFalseStep = {
  type: 'true_false';
  id: string;
  statement: string;
  answer: boolean;
  hints: [string, string?, string?];
  explanation: string;
};

// 3. Ordenação de Blocos / Sequência
type OrderStep = {
  type: 'order';
  id: string;
  prompt: string;
  items: string[];
  correctOrder: number[]; // Índices da ordem correta
  hints: [string, string?, string?];
  explanation: string;
};

// 4. Associação de Pares
type MatchStep = {
  type: 'match';
  id: string;
  prompt: string;
  pairs: { left: string; right: string }[];
  hints: [string, string?, string?];
  explanation: string;
};

// 5. Preenchimento de Lacunas
type FillBlankStep = {
  type: 'fill_blank';
  id: string;
  prompt: string;
  template: string; // Ex: "Uma variável armazena um {0} na memória {1}."
  blanks: string[][]; // Lista de alternativas para cada lacuna: [opções lacuna 0, opções lacuna 1]
  correctAnswers: string[];
  hints: [string, string?, string?];
  explanation: string;
};

// 6. Previsão de Saída (Mental Compiler)
type CodePredictStep = {
  type: 'code_predict';
  id: string;
  code: string;
  question: string;
  options: {
    id: string;
    text: string;
    whyWrong?: string;
  }[];
  correctId: string;
  hints: [string, string?, string?];
  explanation: string;
};

// 7. Desafio de Código Interativo no Laboratório
type CodeChallengeStep = {
  type: 'code_challenge';
  id: string;
  prompt: string;
  starterCode: string;
  solution: string;
  tests: {
    description: string;
    run: string;
    expect: string | number | boolean;
  }[];
  hints: [string, string?, string?];
  explanation: string;
};
```

---

## 3. Regras de Validação Estrita (Zod)

O script `npm run validate:content` aplica as seguintes regras automáticas:

1. **Nenhuma lição começa com exercício**: os passos 0 e 1 devem obrigatoriamente ser do tipo `theory`.
2. **Pistas válidas**:
   - `hints[0]` é estritamente obrigatório em todo exercício.
   - Nenhuma pista pode conter a resposta correta literal (análise de texto normalizado).
3. **Qualidade de alternativas (`multiple_choice` e `code_predict`)**:
   - Máximo de 4 opções por questão.
   - Textos de opções com até 80 caracteres.
   - Todas as alternativas incorretas **devem** possuir feedback no campo `whyWrong`.
4. **Resumo completo**:
   - Todo resumo deve ter de 3 a 5 pontos (`bullets`) e um texto formatado para o Caderno (`notebookText`).

---

## 4. Exemplos Completos de Lições Canônicas

### Exemplo 1: Trilha Letramento Digital (`ld-m1-l1`)
```json
{
  "id": "ld-m1-l1",
  "moduleId": "ld-m1",
  "title": "O que tem dentro do seu celular?",
  "estimatedMinutes": 6,
  "objective": "Compreender a diferença entre hardware (as peças físicas) e software (os programas).",
  "steps": [
    {
      "type": "theory",
      "title": "Celular: uma caixinha cheia de tecnologia",
      "body": "Você usa o celular todos os dias para mandar mensagens e ver vídeos. Mas você já parou para pensar em como ele funciona por dentro?",
      "callout": {
        "kind": "tip",
        "text": "Pense no aparelho como uma casa: tem a estrutura física (paredes) e o que acontece dentro dela (as pessoas)."
      }
    },
    {
      "type": "theory",
      "title": "Hardware: a parte que você toca",
      "body": "Tudo o que é físico no celular se chama **Hardware**. A tela de vidro, a bateria que esquenta, a câmera e o processador são exemplos de hardware.",
      "callout": {
        "kind": "jargon",
        "text": "Hardware: qualquer peça física de um computador ou smartphone que você pode tocar."
      }
    },
    {
      "type": "theory",
      "title": "Software: a inteligência dos programas",
      "body": "Sem instruções, o hardware é apenas uma pedra de vidro e metal. O **Software** é o conjunto de programas e códigos que dizem ao hardware o que fazer.",
      "callout": {
        "kind": "jargon",
        "text": "Software: os aplicativos, sistemas e comandos invisíveis que rodam no aparelho."
      }
    },
    {
      "type": "multiple_choice",
      "id": "ld-m1-l1-ex1",
      "question": "Se a tela do seu celular trincar após uma queda, qual parte sofreu o dano físico?",
      "options": [
        {
          "id": "opt-1",
          "text": "Hardware",
          "whyWrong": undefined
        },
        {
          "id": "opt-2",
          "text": "Software",
          "whyWrong": "Software são os programas e aplicativos, que não sofrem trincos físicos ao cair no chão."
        },
        {
          "id": "opt-3",
          "text": "Antivírus",
          "whyWrong": "Antivírus é um aplicativo (software) de proteção digital, não uma peça física."
        }
      ],
      "correctId": "opt-1",
      "hints": [
        "Lembre-se da definição: o que você pode tocar fisicamente com as mãos?",
        "A tela é uma peça de vidro fabricada em uma indústria de componentes eletrônicos.",
        "Essa peça física se enquadra na categoria de componentes materiais do aparelho."
      ],
      "explanation": "A tela é uma peça física de vidro e componentes eletrônicos, sendo portanto um hardware."
    }
  ],
  "summary": {
    "bullets": [
      "Hardware é toda a parte física do celular (tela, bateria, processador).",
      "Software são os aplicativos e o sistema operacional que dão vida ao hardware.",
      "Um não funciona sem o outro: o hardware executa o que o software manda."
    ],
    "notebookText": "Hardware = parte física que tocamos.\nSoftware = programas e aplicativos invisíveis.\nExemplo: A tela é hardware; o WhatsApp é software."
  }
}
```

### Exemplo 2: Trilha Programação do Zero (`pz-m1-l1`)
```json
{
  "id": "pz-m1-l1",
  "moduleId": "pz-m1",
  "title": "Conversando com o computador: console.log",
  "estimatedMinutes": 7,
  "objective": "Aprender a exibir suas primeiras mensagens no console usando JavaScript.",
  "steps": [
    {
      "type": "theory",
      "title": "Como o computador fala conosco?",
      "body": "Quando programamos, precisamos de um jeito do computador nos mostrar o resultado das contas e mensagens. Esse canal de saída é o **Console**.",
      "callout": {
        "kind": "jargon",
        "text": "Console: a janela de texto onde o programa imprime respostas, avisos e resultados."
      }
    },
    {
      "type": "theory",
      "title": "O comando console.log()",
      "body": "Em JavaScript, o comando para imprimir um texto na tela é `console.log(...)`. O que você colocar dentro dos parênteses e entre aspas será exibido.",
      "codeExample": {
        "code": "console.log(\"Olá, mundo!\");",
        "output": "Olá, mundo!",
        "annotations": [
          { "line": 1, "note": "As aspas indicam que o texto dentro delas deve ser exibido exatamente como está." }
        ]
      }
    },
    {
      "type": "code_predict",
      "id": "pz-m1-l1-ex1",
      "code": "console.log(\"Koda\");",
      "question": "O que será exibido no console ao executar o código acima?",
      "options": [
        {
          "id": "opt-1",
          "text": "Koda",
          "whyWrong": undefined
        },
        {
          "id": "opt-2",
          "text": "\"Koda\" com aspas",
          "whyWrong": "As aspas servem apenas para delimitar o texto no código; o console imprime o texto limpo."
        },
        {
          "id": "opt-3",
          "text": "console.log",
          "whyWrong": "console.log é o nome do comando que manda imprimir, não o que é impresso."
        }
      ],
      "correctId": "opt-1",
      "hints": [
        "Pense no que fica dentro das aspas.",
        "O console exibe a mensagem enviada, descartando as aspas de delimitação.",
        "A saída é o nome do nosso mascote."
      ],
      "explanation": "O comando console.log imprime no console o texto exato passado entre aspas."
    }
  ],
  "summary": {
    "bullets": [
      "O console é o canal onde os programas mostram mensagens e respostas de texto.",
      "Usamos console.log(\"texto\") para exibir mensagens na tela.",
      "Textos em JavaScript sempre devem vir cercados por aspas duplas ou simples."
    ],
    "notebookText": "Comando console.log(\"...\"):\nExibe um texto na tela de saída do programa.\nExemplo: console.log(\"Oi!\") mostra Oi! no console."
  }
}
```

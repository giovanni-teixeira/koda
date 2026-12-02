# Relatório de Auditoria Técnica — Fase 0 (Koda)

> **Documento:** `docs/koda/AUDITORIA.md`  
> **Data:** 05 de Novembro de 2026  
> **Responsável:** Engenheiro de Software Koda  
> **Status:** Concluído (Sem alterações de código do app)

---

## 1. Mapeamento do Repositório

### 1.1 Estrutura de Diretórios
```
coditech/
├── app/                              # Expo Router (Roteamento baseado em arquivos)
│   ├── (auth)/
│   │   └── login.tsx                 # Tela de Login/Onboarding (OTP SMS + E-mail)
│   ├── (tabs)/                       # Navegação inferior por abas
│   │   ├── _layout.tsx               # Configuração das abas inferiores
│   │   ├── index.tsx                 # Trilha de Aprendizado (Home do aluno)
│   │   ├── practice.tsx              # Central de Prática Livre / Revisão
│   │   ├── playground.tsx            # Laboratório de Código (Mobile IDE)
│   │   ├── leaderboard.tsx           # Ranking e Ligas
│   │   ├── notebook.tsx              # Caderno Digital Offline
│   │   ├── profile.tsx               # Perfil, Estatísticas e Ajustes
│   │   └── quests.tsx                # Missões Diárias (Sub-rota)
│   ├── lesson/
│   │   └── [id].tsx                  # Motor Executor de Lições
│   ├── _layout.tsx                   # Layout Raiz com carregamento de fontes
│   └── index.tsx                     # Ponto de entrada (Gatekeeper de Sessão)
├── assets/                           # Fontes Geomanist, Ícones, Mascote Koda, Áudio
├── docs/                             # Documentação Técnica e Acadêmica
│   └── koda/                         # Especificações Mestres (00 a 07), DECISIONS.md
├── src/
│   ├── components/                   # UI reutilizável (DuoHeader, Mascot, Keyboard, etc.)
│   ├── data/
│   │   ├── coursesData.ts            # Cursos individuais legados (curso-1 a curso-8)
│   │   └── careerTracksData.ts       # Trilhas compostas (Full Stack, Python, Backend, Frontend)
│   ├── services/
│   │   └── authService.ts            # Integração Firebase Auth + Resend OTP
│   ├── store/
│   │   └── useAppStore.ts            # Zustand Store persistido com AsyncStorage
│   ├── styles/                       # Tipografia e estilos globais
│   ├── theme/                        # Hook useTheme (Dark/Light mode)
│   └── utils/                        # Gerador de efeitos sonoros Web Audio offline
├── package.json                      # Dependências (React Native 0.88, Expo 58, React 19)
├── tsconfig.json                     # Configuração TypeScript (Strict mode)
├── app.json                          # Configuração Expo / Android (app.koda.learn)
└── eas.json                          # Configuração de builds em nuvem
```

---

### 1.2 Onde Vivem os Conceitos-Chave no Código Atual

| Conceito | Onde Vive Atualmente | Diagnóstico Arquitetural |
| :--- | :--- | :--- |
| **Navegação** | `app/(tabs)/_layout.tsx`, `app/index.tsx`, `app/lesson/[id].tsx` | Abas fixadas com 5 telas; Caderno oculto (`href: null`); tabBarStyle sem leitura dinâmica de `useSafeAreaInsets`. |
| **Estado & Persistência** | `src/store/useAppStore.ts` | Store único (`pathlearn-offline-storage`) via Zustand + AsyncStorage. Guarda tudo em um único objeto gigante sem schemas de validação. |
| **Conteúdo das Lições** | `src/data/coursesData.ts` e `src/data/careerTracksData.ts` | Arquivos TypeScript estáticos com objetos em memória (~3.000 linhas de código misturando dados e tipagens imperfeitas). |
| **Downloads / Cache** | `useAppStore.ts` (`downloadedCourses`, `downloadCourse`, `removeCourseDownload`) e `app/(tabs)/index.tsx` | Mock assíncrono com `setTimeout`. Bloqueia acesso a lições caso o curso não esteja no dicionário booleano em memória. |
| **Sistema de Vidas** | `useAppStore.ts` (`hearts`, `maxHearts`, `lastHeartLostAt`, `loseHeart`, `refillHearts`), `DuoHeader.tsx`, `lesson/[id].tsx`, `profile.tsx` | UI com corações vermelhos, penalidade de erro, timers de recarga de 30 min e bloqueio do fluxo quando vidas chegam a zero. |
| **Laboratório de Código** | `app/(tabs)/playground.tsx` | Execução direta de JavaScript com `new Function('console', code)` na thread de UI, sem timeout contra loops infinitos. |
| **Caderno de Anotações** | `src/store/useAppStore.ts` (`notebookEntries`, `saveNotebookEntry`) e `app/(tabs)/notebook.tsx` | **Funcionalidade saudável e offline**: salva notas com títulos, datas e tags de curso, permitindo edição e exclusão. |

---

## 2. Diagnóstico de Execução e Testes

- **TypeScript (`npm run typecheck`):** Executado com sucesso (`tsc --noEmit` retornou código 0).
- **Testes Automatizados:** Inexistentes. Não há script `"test"` no `package.json`, nem biblioteca de asserção (Jest) configurada no repositório.
- **Validação de Conteúdo:** Inexistente. Não há script `validate:content` nem validação via Zod; se um ID de lição estiver errado ou faltar uma propriedade no JSON, o app trava em runtime.

---

## 3. Análise Detalhada dos Bugs Reportados (Causa Raiz por Arquivo e Linha)

### 3.1 Downloads / Cache Inconsistente ("Liberar espaço")
- **Arquivo:** `src/store/useAppStore.ts` (linhas 291–315) e `app/(tabs)/index.tsx` (linhas 99–140)
- **Causa Raiz:**  
  1. `downloadedCourses` iniciava com valores hardcoded (`'curso-1': true`, `'curso-3': true...`). As trilhas `FOUR_CAREER_TRACKS` (ex: `track-fullstack`) não existiam nessa lista inicial.
  2. Em `index.tsx` (linhas 130–140), o clique para iniciar a lição verificava:
     ```ts
     if (isOfflineSimulated && !isDownloaded) { // bloqueava o usuário! }
     ```
  3. Não havia conferência de arquivos reais no disco. O botão "Liberar espaço" apenas deletava a chave no store do Zustand, gerando inconsistência onde cursos apareciam como baixados sem existir ou eram bloqueados mesmo estando no bundle.

### 3.2 Curso de Letramento Digital Inacessível
- **Arquivo:** `src/data/coursesData.ts` (linhas 134–180), `app/(tabs)/index.tsx` (linhas 90–98, 786–840)
- **Causa Raiz:**  
  1. Na estrutura de `CAREER_PATHS`, existem apenas 4 trilhas (`fullstack`, `python`, `backend`, `frontend`). **Não existia uma trilha cadastrada para Letramento Digital**.
  2. O conteúdo de Letramento Digital estava espalhado em cursos soltos (`curso-1`, `curso-2`, `curso-3`), acessíveis apenas por uma aba secundária ("Cursos") do modal.
  3. Quando o usuário selecionava um curso avulso, o `activeCourseId` mudava para `curso-1`, mas o `activeCareerPathId` permanecia `fullstack`. O gerador de níveis contínuos (`getTrackWithContinuousLevels`) tentava cruzar os dados da trilha Full Stack com o curso de Letramento, gerando IDs inexistentes que faziam o lookup em `app/lesson/[id].tsx` falhar e carregar um fallback incorreto.

### 3.3 Botões Travados em Fluxos de Lição (Python, Full Stack, Socrática)
- **Arquivo:** `app/lesson/[id].tsx` (linhas 1250–1270, 273–292, 303–320)
- **Causa Raiz:**  
  1. **Ausência de suporte ao `code_slot` no validador do botão:**  
     Na função `canCheckCurrent()` (linha 1250):
     ```ts
     function canCheckCurrent(): boolean {
       if (!currentExercise) return Boolean(selectedChoiceId);
       if (currentExercise.type === 'token_reordering') return selectedTokens.length > 0;
       if (currentExercise.type === 'bug_hunter') return selectedBugLine !== null && selectedCorrectionId !== null;
       return Boolean(selectedChoiceId); // FALHA AQUI!
     }
     ```
     O exercício do tipo `code_slot` (muito usado em Python e Full Stack) usa o input de texto `codeSlotInput`. A função `canCheckCurrent()` não contemplava `code_slot`, caindo no fallback `Boolean(selectedChoiceId)`, que era `null`. Com isso, o botão "VERIFICAR" ficava **permanentemente desabilitado/congelado**.
  2. **Travamento no botão "Tentar novamente":**  
     O controle era feito por variáveis booleanas soltas (`isChecked`, `isCurrentCorrect`). Ao errar e clicar em "Tentar novamente", `handleContinue` setava `setIsChecked(false)`. Como `canCheckCurrent()` era `false`, o botão ficava travado.
  3. **Orientação Socrática Fake:**  
     Linhas 340–360 guardavam perguntas em uma fila simulada de IA com chamadas síncronas que geravam textos pré-fabricados ou congelavam o modal em modo offline.

### 3.4 Header com Nome de Trilha Antiga
- **Arquivo:** `app/(tabs)/index.tsx` (linhas 93–96, 235) e `src/components/DuoHeader.tsx`
- **Causa Raiz:**  
  O título exibido no topo da tela não derivava da rota ou do curso que estava sendo exibido, e sim da variável global do store `activeCareerPathId`. Ao trocar de curso avulso no modal, o título permanecia preso em "FULL-STACK DEVELOPER".

### 3.5 Status "Concluído" Não Atualiza Imediatamente
- **Arquivo:** `src/store/useAppStore.ts` (linhas 270–285) e `app/(tabs)/index.tsx` (linhas 280–310)
- **Causa Raiz:**  
  O progresso era guardado apenas como uma lista simples de strings `completedLessons: string[]`. As telas filhas e cards de módulos calculavam status através de estados derivados locais recalculados em render, sem subscrição seletiva ou modelo de módulo `completed` explícito.

### 3.6 Rodapé Cortado / Barra Inferior Oculta (Overflow)
- **Arquivo:** `app/(tabs)/_layout.tsx` (linhas 14–22) e telas principais
- **Causa Raiz:**  
  1. A barra de abas (`tabBarStyle`) utilizava `height: 68` fixo e `paddingBottom: 8` fixo.
  2. Não havia utilização de `useSafeAreaInsets().bottom`. Em aparelhos Android com navegação padrão por 3 botões ou barra de gestos, a barra do sistema cobria os ícones e rótulos das abas.
  3. Falta de `KeyboardAvoidingView` em formulários de digitação.

### 3.7 Rolagem Desnecessária em Exercícios
- **Arquivo:** `app/lesson/[id].tsx` (linhas 1300–1490)
- **Causa Raiz:**  
  A tela inteira do exercício estava encapsulada em um único `ScrollView` vertical com padding inferior de 110 dp. Não havia divisão em 3 zonas (Header fixo, Conteúdo flexível com scroll condicional e Rodapé fixo). Em telas pequenas (5"), até perguntas de 1 linha exigiam rolagem manual para alcançar o botão de verificação.

### 3.8 Ergonomia do Botão Principal
- **Arquivo:** `app/lesson/[id].tsx` (linhas 850–920)
- **Causa Raiz:**  
  Não existia um componente `PrimaryButton` padronizado. O botão de checagem sofria variações de tamanho, cor e comportamento entre as telas de teoria e os diferentes tipos de exercícios.

### 3.9 Nomenclatura em Inglês e Termos Ambíguos
- **Arquivo:** Vários (`useAppStore.ts`, `index.tsx`, `playground.tsx`, `DuoHeader.tsx`)
- **Causa Raiz:**  
  Ausência de um dicionário centralizado `i18n/ptBR.ts`. Termos como `Career Paths`, `Streak`, `Lab`, `Leaderboard` e feedbacks gerados continham termos em inglês ou jargões não explicados.

### 3.10 Cores Conflitantes por Módulo
- **Arquivo:** `src/data/coursesData.ts` (linhas 10–120)
- **Causa Raiz:**  
  Cada módulo definia propriedades arbitrárias de cores (`color: "#6366F1"`, `secondaryColor: "#4F46E5"`, etc.). Não havia um tema único e unificado herdado da trilha pai conforme especificado no documento `00-VISAO-GERAL.md §5`.

### 3.11 Ordem das Trilhas e Escopo Inadequado
- **Arquivo:** `src/data/coursesData.ts` (linhas 134–180)
- **Causa Raiz:**  
  O app colocava "Full-Stack Developer" como 1ª trilha padrão, assustando iniciantes e violando a Decisão D2 (Letramento Digital deve ser a primeira trilha e ponto de partida do app).

### 3.12 Falta de Base Conceitual Antes do Exercício
- **Arquivo:** `src/data/careerTracksData.ts`
- **Causa Raiz:**  
  Várias lições possuíam apenas 1 frase genérica de descrição e já cobravam preenchimento de código complexo sem explicar tags, variáveis ou lógica antecipadamente.

### 3.13 Pistas que Entregavam a Resposta
- **Arquivo:** `app/lesson/[id].tsx` (linhas 285–287) e `careerTracksData.ts`
- **Causa Raiz:**  
  O feedback de erro imprimia explicitamente: `Resposta esperada: "${currentExercise.codeSlotData?.expectedAnswer}"`, invalidando o propósito pedagógico do exercício.

### 3.14 Textos de IA Artificiais em Tempo de Execução
- **Arquivo:** `src/store/useAppStore.ts` (linhas 452–498)
- **Causa Raiz:**  
  Presença de métodos `getSocraticAnswerOnline` e `syncDoubts` que simulavam respostas robóticas de IA, em desacordo com a Decisão D6.

### 3.15 Resumo da Lição Inadequado
- **Arquivo:** `app/lesson/[id].tsx` (linhas 326–334)
- **Causa Raiz:**  
  O resumo gerado para o Caderno era apenas a concatenação crua do título e da frase de explicação (`lesson.theoryCard?.explanation`), sem a estrutura pedagógica de síntese em 3 tópicos (O que aprendeu, Palavras novas, Para lembrar).

### 3.16 Sistema de Vidas Punitivo
- **Arquivo:** `src/store/useAppStore.ts` (linhas 210–270), `app/lesson/[id].tsx` (linhas 294–300, 950–1000)
- **Causa Raiz:**  
  Ao errar 5 vezes, o aluno era impedido de avançar (`showGameOverModal`), sendo obrigado a "esperar recarregar" ou mudar para um modo secundário de prática, quebrando o ritmo de estudo.

### 3.17 Preservação do Caderno Offline (Ponto Positivo)
- **Arquivo:** `app/(tabs)/notebook.tsx`
- **Diagnóstico:**  
  O Caderno funciona localmente via AsyncStorage. Não há regressão detectada; deve ser mantido e conectado ao novo botão "Salvar no Caderno" no final das lições.

---

## 4. Dívidas Técnicas Críticas que Bloqueiam os Sprints

1. **Ausência de Zod e Validação de Conteúdo na Build:** Lições mal formatadas não quebram o build, quebram o app na mão do usuário.
2. **Execução Insegura no Laboratório:** `new Function('console', code)` roda na thread principal do React Native. Um loop infinito congela o app e aciona o diálogo ANR do Android.
3. **Falta de Sistema de Testes Automatizados (Jest/Testing Library):** Não há como garantir que o cálculo de progresso e a máquina de estados não regridam sem testes unitários.
4. **Estado Fragmentado:** Falta da tipagem estrita de status da lição (`locked | available | in_progress | completed`) no store global.

---

## 5. Propostas de Ajustes e Decisões Iniciais

Todas as decisões iniciais recomendadas pelos documentos mestres foram aceitas e consolidadas em `docs/koda/DECISIONS.md`:
1. **Downloads:** Opção A implementada no Sprint 1 (duas trilhas embutidas em JSON leve; remoção do gerenciador de downloads).
2. **Vidas:** Remoção completa no Sprint 3, com migração de dados de usuários prévios para não deixar lixo no AsyncStorage.
3. **Nomenclatura:** Criação de `src/i18n/ptBR.ts` no Sprint 2 com 100% dos termos unificados em português.
4. **Prática Livre:** Oculta por feature flag `ENABLE_FREE_PRACTICE = false` para focar nas duas trilhas completas.
5. **Navegação Inferior:** Reorganizada em 4 abas visíveis: **Trilhas, Caderno, Laboratório, Perfil**.

---

## 6. Conclusão da Fase 0

O código do app foi auditado e mantido intacto. Nenhum arquivo de código foi alterado nesta fase; apenas os documentos de governança (`docs/koda/*`) foram adicionados. O repositório está pronto para o início da **Fase 1 (Sprint 1 — Estabilidade)**.

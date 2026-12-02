# Koda — Documento Mestre para Desenvolvimento

> Leia este arquivo primeiro. Os arquivos `01` a `06` são os sprints, em ordem. Cada sprint pode ser desenvolvido e testado separadamente.

## 1. O que é o Koda

App mobile **gratuito**, **gamificado** (estilo Duolingo) e **100% offline-first**, que ensina tecnologia e programação do zero absoluto. Stack: **React Native + Expo**, com saída principal em **APK Android** que roda em aparelhos simples.

Pilares inegociáveis:

1. **Offline-first**: nenhuma funcionalidade essencial pode depender de internet (lições, caderno, laboratório, progresso, feedback).
2. **Lições curtas**: 5 a 10 minutos.
3. **Didática primeiro**: sempre teoria curta → exemplo → prática. Nunca exercício "do nada".
4. **Qualidade > quantidade**: poucas trilhas, mas completas.

## 2. Decisões de produto (já tomadas)

| # | Decisão | Motivo |
|---|---------|--------|
| D1 | O app lança com **apenas 2 trilhas**: **Letramento Digital** e **Programação do Zero** | Feedback de teste: muitas trilhas incompletas prejudicam a experiência |
| D2 | **Letramento Digital é a 1ª trilha** e o ponto de partida do app | É a base para quem nunca usou um computador |
| D3 | Segurança Digital e IA responsável viram **módulos dentro do Letramento Digital** (não são trilhas separadas) | Mantém o escopo enxuto sem perder conteúdo |
| D4 | Trilhas **Python** e **Full Stack** ficam **ocultas** (feature flag `ENABLE_LEGACY_TRACKS=false`), sem apagar o código | Evita bugs e conteúdo incompleto no teste |
| D5 | **Sistema de vidas removido** por completo | Pune o aprendizado e quebra o ritmo |
| D6 | **Nenhum texto gerado por IA em tempo de execução.** Todo conteúdo, dica e feedback é **escrito e revisado** por humanos e empacotado no app | Textos de IA soaram artificiais/rasos e contradizem o offline-first |
| D7 | Linguagem 100% em **português do Brasil**, tom acolhedor, para público iniciante/ensino médio | Público-alvo |
| D8 | Linguagem de programação da trilha 2: **JavaScript** | É a que o Laboratório de Código já executa offline |

> **Sugestão técnica (decisão do dev, ver Sprint 1):** para a versão de teste, **embutir as 2 trilhas dentro do APK** e remover o gerenciador de downloads. Duas trilhas em JSON são leves (poucos MB). Isso elimina de uma vez a classe de bugs de download/cache. O gerenciador de downloads pode voltar depois, se houver mais trilhas.

## 3. Nomenclatura padrão (PT-BR)

| Antes | Depois |
|-------|--------|
| Career Paths | **Trilhas de Aprendizado** |
| Trilha sem fim | **Prática Livre** (exercícios extras sem pressão, para revisar o que já aprendeu) — *ou remover se não estiver pronta* |
| Orientação Socrática | **Me dê uma pista** (pistas escritas, ver Sprint 3) |
| Dica didática (IA) | **Pista** (3 níveis, escrita à mão) |
| Resumo da lição | **Resumo da lição** (vai para o Caderno) |
| Lab | **Laboratório de Código** |
| Notebook | **Caderno** |

Criar um arquivo único `src/i18n/ptBR.ts` (ou equivalente) com todos os textos de interface. **Zero string hardcoded em inglês nas telas.**

## 4. Arquitetura recomendada (resumo)

### 4.1 Camadas

```
src/
  app/ (ou screens/)        -> telas e navegação
  components/               -> UI reutilizável (Button, LessonStep, FeedbackSheet...)
  content/
    tracks/
      letramento-digital/   -> JSON dos módulos e lições
      programacao-do-zero/
    schema/                 -> tipos TypeScript + validação (zod)
  state/                    -> progresso, caderno, configurações
  services/
    progress.ts             -> regras de conclusão e desbloqueio
    codeRunner.ts           -> execução segura de JS
  theme/                    -> cores por trilha, tipografia, espaçamentos
  i18n/ptBR.ts
```

### 4.2 Princípios

- **Fonte única da verdade do progresso**: um store persistido (ex.: Zustand + `expo-sqlite` ou `react-native-mmkv`). **Nenhuma tela guarda status de conclusão em estado local.**
- **Conteúdo desacoplado do código**: lições em JSON validado por schema na build (script `npm run validate:content` que falha se o JSON estiver quebrado).
- **Header e navegação derivados da rota atual**, nunca de variável global.
- **Todo botão assíncrono** tem estado `loading` com timeout e estado de erro com saída (nunca fica preso).

## 5. Identidade visual por trilha

Cada trilha tem **uma cor principal**, usada em **todos** os seus módulos/subcursos (card, header, barra de progresso, botão principal da lição, ícones).

| Trilha | Cor principal sugerida | Uso |
|--------|-----------------------|-----|
| Letramento Digital | `#1CB0F6` (azul) | header, cards, botão |
| Programação do Zero | `#58CC02` (verde) ou `#7C4DFF` (roxo) | idem |

Definir em `theme/tracks.ts`:

```ts
export const trackTheme = {
  'letramento-digital': { primary: '#1CB0F6', primaryDark: '#1899D6', soft: '#DDF4FF' },
  'programacao-do-zero': { primary: '#7C4DFF', primaryDark: '#5E35B1', soft: '#EDE7FF' },
} as const;
```

Regras:
- Contraste mínimo **4.5:1** entre texto e fundo (WCAG AA).
- Nunca usar cor como única forma de indicar certo/errado (usar ícone ✔/✖ + texto também).

## 6. Mapa dos sprints

| Sprint | Arquivo | Foco | Bloqueia |
|--------|---------|------|----------|
| 1 | `01-SPRINT-1-ESTABILIDADE.md` | Bugs críticos, progresso, navegação, downloads | Todos |
| 2 | `02-SPRINT-2-UI-UX.md` | Layout, safe area, botões, cores, nomenclatura | Sprint 3 |
| 3 | `03-SPRINT-3-MOTOR-DE-LICAO.md` | Fluxo teoria→prática, pistas, feedback, resumo, remoção de vidas | Sprints 4 e 5 |
| 4 | `04-SPRINT-4-TRILHA-LETRAMENTO.md` | Currículo e conteúdo da trilha 1 | — |
| 5 | `05-SPRINT-5-TRILHA-PROGRAMACAO.md` | Currículo e conteúdo da trilha 2 + Laboratório | — |
| 6 | `06-SPRINT-6-QA-E-RELEASE.md` | Testes, performance, APK, rollout do teste | — |

**Sprints 4 e 5 podem rodar em paralelo** (conteúdo vs. código) assim que o Sprint 3 estiver pronto. Idealmente o conteúdo é escrito em paralelo desde o Sprint 1.

## 7. Definição de "Pronto" (vale para todo item)

Um item só está pronto quando:

- [ ] Funciona em **Modo Avião** (testado de fato)
- [ ] Testado em pelo menos **3 tamanhos de tela** (pequena ~5", média ~6.1", grande ~6.7") e **1 aparelho Android antigo/simples**
- [ ] Sem texto em inglês visível ao usuário
- [ ] Sem warning/erro novo no console
- [ ] Estado persiste após **fechar e reabrir o app** (kill do processo)
- [ ] Critérios de aceite do item cumpridos e marcados no checklist

## 8. Mapeamento: feedback de teste → onde está resolvido

| Apontamento do teste | Sprint / Seção |
|----------------------|----------------|
| Downloads/cache inconsistente, "liberar espaço" | S1 §2 |
| Curso de Letramento não abre | S1 §3 |
| Botões travados (Python, Full Stack, Socrática) | S1 §4 |
| Header com nome de trilha antiga | S1 §5 |
| Status "concluído" não atualiza | S1 §6 |
| Rodapé cortado / barra inferior oculta | S2 §1 |
| Rolagem desnecessária em exercícios | S2 §2 |
| Botão principal maior e embaixo | S2 §3 |
| Nomenclaturas em inglês / termos ambíguos | S2 §4 |
| Cores por trilha | S2 §5 |
| Ordem das trilhas / escopo | S4 e S5, decisões D1–D4 |
| Falta de base conceitual antes do exercício | S3 §1 |
| Pistas entregam a resposta | S3 §3 |
| Textos de IA artificiais | S3 §4 (decisão D6) |
| Resumo da lição | S3 §5 |
| Remover vidas | S3 §6 |
| Caderno offline (ponto positivo) | Manter; teste de regressão no S6 |

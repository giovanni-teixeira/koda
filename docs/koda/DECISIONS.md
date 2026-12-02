# Registro de Decisões Técnicas e de Produto (DECISIONS.md)

Este documento registra todas as decisões arquiteturais, de produto e de implementação adotadas no Koda, documentando contexto, opção escolhida, alternativas consideradas, justificativa técnica e como reverter se necessário.

---

## D-001: Gestão de Conteúdo e Remoção do Gerenciador de Downloads (Opção A)
- **Data:** 2026-11-05
- **Referência:** `00-VISAO-GERAL.md` §2, `01-SPRINT-1-ESTABILIDADE.md` §2
- **Contexto:** O usuário relatou inconsistência grave no download/cache ("baixar 1 curso marca outros como baixados", falhas em modo offline).
- **Opção Escolhida:** **Opção A** — Embutir as 2 trilhas oficiais (`letramento-digital` e `programacao-do-zero`) diretamente no bundle do APK em JSON estático compilado. Remover telas, botões ("Liberar espaço") e lógica assíncrona de download de cursos.
- **Alternativas Consideradas:** Opção B — Manter gerenciador de downloads por `trackId` com checagem em disco via `expo-file-system`.
- **Motivo da Escolha:** As duas trilhas completas em JSON pesam menos de 2 MB. Embutir no bundle elimina 100% dos bugs de cache, rede e corrida de estado, tornando o app verdadeiramente offline-first desde a primeira abertura sem atrito para estudantes de baixa conectividade.
- **Como Reverter:** Reintroduzir o módulo de download em `services/downloadManager.ts` consumindo endpoints remotos quando houver catálogo dinâmico (> 5 trilhas).

---

## D-002: Fluxo Ergonômico do Botão Principal de Exercício
- **Data:** 2026-11-05
- **Referência:** `02-SPRINT-2-UI-UX.md` §3.3
- **Contexto:** Feedback de teste apontou dúvida sobre "confirmar/OK e depois verificar". O botão precisa ser acionável com o polegar sem saltar na tela.
- **Opção Escolhida:** Padrão clássico comprovado de microlearning: **Selecionar opção → [Verificar] → [Continuar]** (ou [Entendi] → [Tentar de novo] em caso de erro).
- **Alternativas Consideradas:** Fluxo de dois passos com modal intermediário de confirmação antes da verificação.
- **Motivo da Escolha:** Reduz toques desnecessários, mantém ritmo dinâmico de estudo e posiciona o botão fixo no rodapé ergonômico acima dos insets do sistema.
- **Como Reverter:** Alterar os estados no reducer da máquina de estados em `src/components/PrimaryButton.tsx` e `app/lesson/[id].tsx`.

---

## D-003: Remoção do Sistema de Vidas e Substituição por Reforço Positivo
- **Data:** 2026-11-05
- **Referência:** `00-VISAO-GERAL.md` D5, `03-SPRINT-3-MOTOR-DE-LICAO.md` §6
- **Contexto:** Sistema de corações/vidas penalizava erros, gerava ansiedade e impedia que iniciantes continuassem aprendendo sem esperar 30 minutos ou pagar/assistir anúncios.
- **Opção Escolhida:** Remoção total de vidas (UI, estado e persistência). Mecânica de motivação baseada em:
  1. **Sequência de dias** (ofensiva/streak diário);
  2. **Pontos de Experiência (XP)** por lição e acertos;
  3. **Selos de conquista** ao concluir cada módulo;
  4. **Meta diária simples** (1 lição/dia).
- **Termo Padronizado em PT-BR:** **Pontos de Experiência (XP)** (mantendo a sigla amplamente conhecida em jogos no Brasil, com explicação no onboarding).
- **Alternativas Consideradas:** Vidas infinitas apenas para quem errasse menos de 3 vezes.
- **Motivo da Escolha:** Acolhimento pedagógico para iniciantes absolutos. Errar faz parte do aprendizado de lógica.
- **Como Reverter:** Não recomendada a reversão; se necessária, recriar a chave `hearts` no store global.

---

## D-004: Ocultação da "Prática Livre" (Trilha sem fim) por Feature Flag
- **Data:** 2026-11-05
- **Referência:** `02-SPRINT-2-UI-UX.md` §4.3
- **Contexto:** A tela "Praticar" atual depende de geradores automáticos que não possuem curadoria pedagógica suficiente para a rodada de testes.
- **Opção Escolhida:** Ocultar a Prática Livre atrás de feature flag `ENABLE_FREE_PRACTICE = false` e remover a aba da navegação inferior principal, concentrando o foco do usuário nas duas trilhas estruturadas.
- **Alternativas Consideradas:** Deixar tela com exercícios repetidos ou incompletos.
- **Motivo da Escolha:** "Qualidade > quantidade" (Pilar 4). Evita feedback negativo sobre conteúdo incompleto.
- **Como Reverter:** Alterar a flag para `true` em `src/config/features.ts` quando o banco de revisão espaçada estiver populado.

---

## D-005: Cores Primárias Padronizadas por Trilha
- **Data:** 2026-11-05
- **Referência:** `00-VISAO-GERAL.md` §5, `02-SPRINT-2-UI-UX.md` §5
- **Contexto:** Cada módulo tinha cores diferentes e conflitantes no código anterior.
- **Opção Escolhida:**
  - **Letramento Digital:** Azul (`primary: #1CB0F6`, `primaryDark: #1899D6`, `soft: #DDF4FF`)
  - **Programação do Zero:** Roxo (`primary: #7C4DFF`, `primaryDark: #5E35B1`, `soft: #EDE7FF`)
- **Alternativas Consideradas:** Cores independentes por módulo ou verde para programação.
- **Motivo da Escolha:** Roxo para programação cria forte distinção do verde de feedback correto (`#58CC02` / `#10B981`) e atende ao contraste WCAG AA (≥ 4.5:1).
- **Como Reverter:** Modificar as constantes em `src/theme/tracks.ts`.

---

## D-006: Organização da Barra de Navegação Inferior (Bottom Tabs)
- **Data:** 2026-11-05
- **Referência:** `02-SPRINT-2-UI-UX.md` §6.4
- **Contexto:** O layout anterior continha 5 abas (Aprender, Praticar, Playground, Ranking, Perfil) e escondia o Caderno (`href: null`).
- **Opção Escolhida:** Fixar 4 abas principais visíveis e ergonômicas:
  1. **Trilhas** (ícone Home/GraduationCap)
  2. **Caderno** (ícone BookOpen / Notebook)
  3. **Laboratório** (ícone Code2)
  4. **Perfil** (ícone User)
- **Alternativas Consideradas:** Manter Ranking e Praticar na barra principal.
- **Motivo da Escolha:** O Caderno é um dos diferenciais mais elogiados no teste e precisa de acesso imediato com 1 toque.
- **Como Reverter:** Alterar `app/(tabs)/_layout.tsx`.

---

## D-007: Adição das Dependências Zod e TSX
- **Data:** 2026-11-05
- **Referência:** `01-SPRINT-1-ESTABILIDADE.md` §3.3 e `03-SPRINT-3-MOTOR-DE-LICAO.md` §2.1
- **Contexto:** Necessidade estrita de validação de schemas de conteúdo em build-time e execução de testes unitários rápidos sem dependência de rede em runtime.
- **Opção Escolhida:**
  - `zod` (~50 KB, zero dependências, compilação estática para TypeScript);
  - `tsx` (devDependency para execução direta de testes em TypeScript com o runner nativo do Node 24).
- **Alternativas Consideradas:** Yup / Joi (maiores ou menos integrados ao TS); Jest + babel-jest (pesado e propenso a conflitos de módulos ESM/CJS).
- **Justificativa:** Zod garante validação offline instantânea de todos os módulos pedagógicos na build. TSX permite rodar os testes unitários em milissegundos sem overhead no APK. Ambas têm zero impacto no bundle final de produção do Expo (zero chamadas de rede em runtime).
- **Como Reverter:** `npm uninstall zod tsx` e retornar para asserções manuais de tipo.

---

## D-008: Onboarding Curto de Três Passos no Primeiro Acesso
- **Data:** 2026-11-05
- **Referência:** `02-SPRINT-2-UI-UX.md` §6.5
- **Contexto:** Estudantes novos precisam entender imediatamente que o app é gratuito, funciona sem internet e foi desenhado para lições rápidas de 5 a 10 minutos.
- **Opção Escolhida:** Modal de onboarding de 3 passos (`src/components/OnboardingModal.tsx`) exibido uma única vez no primeiro lançamento (controlado por `hasSeenOnboarding` persistido no store de progresso). O usuário pode avançar com o botão principal ou tocar em "Pular" a qualquer momento.
- **Alternativas Consideradas:** Onboarding obrigatório antes do login com cadastro antecipado.
- **Motivo da Escolha:** Acesso instantâneo com zero fricção. O estudante entende o propósito do Koda e entra direto no aprendizado prático.
- **Como Reverter:** Omitir `<OnboardingModal />` em `app/(tabs)/index.tsx`.

---

## D-009: Tratamento Universal de Safe Area e Insets no Rodapé
- **Data:** 2026-11-05
- **Referência:** `02-SPRINT-2-UI-UX.md` §1
- **Contexto:** Em aparelhos Android com navegação por 3 botões ou gestos em barra fina, botões no rodapé e barras de aba eram frequentemente cortados ou sobrepostos.
- **Opção Escolhida:** Utilizar `useSafeAreaInsets()` para calcular dinamicamente o espaçamento inferior:
  - `tabBarStyle`: `height: 56 + Math.max(insets.bottom, 8)`, `paddingBottom: Math.max(insets.bottom, 8)`;
  - `bottomActionBar` de lições: `paddingBottom: Math.max(insets.bottom, 16)`.
- **Alternativas Consideradas:** Alturas estáticas fixas com `height: 70` ou suposição de insets zerados.
- **Motivo da Escolha:** Funciona de forma resiliente em 100% dos formatos de tela (720x1280, 1080x2400, 20:9, telas com notch ou barra inferior de gestos).
- **Como Reverter:** Retornar a paddings estáticos em `_layout.tsx` e `lesson/[id].tsx`.


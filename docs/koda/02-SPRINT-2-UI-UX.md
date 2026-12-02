# Sprint 2 — UI, UX e Responsividade

**Objetivo:** o app é utilizável em qualquer Android, sem corte de tela, com botões grandes e identidade clara por trilha.

**Pré-requisito:** Sprint 1 concluído (fluxo de exercício estável).
**Prioridade:** 🟠 Alta

---

## 1. Corte de rodapé / barra de navegação oculta (overflow crítico)

**Causa provável:** layout com `height` fixo ou `Dimensions.get('window')` em vez de áreas seguras; Android com navegação por gestos ou 3 botões; modo edge-to-edge do Expo.

- [ ] **1.1** Instalar e configurar `react-native-safe-area-context`. Envolver o app em `SafeAreaProvider`.
- [ ] **1.2** Usar `useSafeAreaInsets()` para aplicar `paddingBottom` e `paddingTop` nos containers raiz, em vez de `SafeAreaView` improvisado.
- [ ] **1.3** Remover **alturas fixas** (`height: 800`, porcentagens do `Dimensions`) em telas. Usar `flex: 1` + `flexGrow` + `justifyContent`.
- [ ] **1.4** Garantir que a **barra de navegação inferior** (tabs) respeite o inset inferior:

```ts
const insets = useSafeAreaInsets();
<Tab.Navigator screenOptions={{ tabBarStyle: { paddingBottom: Math.max(insets.bottom, 8), height: 56 + Math.max(insets.bottom, 8) } }} />
```

- [ ] **1.5** Revisar `app.json`: `"android": { "edgeToEdgeEnabled": true }` (ou desativar de forma consciente) e `expo-navigation-bar` se necessário. Decidir **uma** estratégia e testar nela.
- [ ] **1.6** Teclado: usar `KeyboardAvoidingView` (Android: `behavior="height"` ou `adjustResize`) em telas com input (Laboratório, Caderno) para o teclado não cobrir o botão.
- [ ] **1.7** Matriz de teste obrigatória:

| Cenário | Verificar |
|---------|-----------|
| Tela pequena (~720×1280) | rodapé e botões visíveis |
| Tela média (~1080×2400) | idem |
| Tela alta/estreita (20:9) | idem |
| Navegação por 3 botões | tabs não ficam atrás dos botões |
| Navegação por gestos | idem |
| Fonte do sistema em 130%–150% | sem cortes nem sobreposição |
| Orientação retrato apenas | travar em retrato (`"orientation": "portrait"`) |

**Critérios de aceite**
- Em todos os cenários acima, **todos** os botões inferiores são tocáveis e visíveis.

---

## 2. Rolagem desnecessária nas telas de exercício

- [ ] **2.1** Layout da tela de exercício em **3 zonas fixas**:

```
┌──────────────────────┐
│ Header: ✕  ▓▓▓░░░ barra de progresso │  (altura fixa)
├──────────────────────┤
│ Conteúdo/pergunta/opções             │  (flex: 1; ScrollView SÓ se transbordar)
├──────────────────────┤
│ Rodapé: botão principal (fixo)       │  (altura fixa + inset)
└──────────────────────┘
```

- [ ] **2.2** Usar `ScrollView` **condicional**: medir o conteúdo (`onContentSizeChange`/`onLayout`) e só habilitar `scrollEnabled` se `contentHeight > containerHeight`.
- [ ] **2.3** Reduzir espaçamentos e tamanhos de fonte **proporcionalmente** em telas pequenas (escala por `useWindowDimensions().height < 700`).
- [ ] **2.4** Quando houver muito texto, o conteúdo rola **dentro da zona do meio**, mantendo o botão principal sempre visível no rodapé.
- [ ] **2.5** Editor de código/Laboratório: altura mínima confortável; o resultado (saída) aparece **abaixo** sem empurrar o botão "Executar" para fora da tela.

**Critérios de aceite**
- Exercícios de múltipla escolha com até 4 opções curtas cabem **sem scroll** em tela de 5".
- O botão principal nunca sai da tela.

---

## 3. Ergonomia do botão principal

- [ ] **3.1** Criar componente único `PrimaryButton`:
  - Altura mínima **56 dp**, largura total com margem lateral de 16 dp, cantos arredondados, texto 16–18 sp em negrito.
  - Área de toque ≥ 48×48 dp.
  - Estados: `default`, `disabled`, `loading`, `success`, `error`.
- [ ] **3.2** Posição: **fixo no rodapé da tela**, acima do inset inferior, alcançável com o polegar.
- [ ] **3.3** **Fluxo padrão de exercício (botão único que muda de rótulo):**

| Estado | Rótulo | Cor |
|--------|--------|-----|
| Nada selecionado | **Verificar** (desabilitado) | cinza |
| Resposta selecionada | **Verificar** | cor da trilha |
| Acertou | **Continuar** | verde |
| Errou | **Entendi** → depois **Tentar de novo** | vermelho suave |

  > Conferir com o time: o feedback mencionou "confirmar/OK e depois verificar". A proposta acima segue o padrão Duolingo (**selecionar → Verificar → Continuar**). Se a intenção for outra, ajustar aqui antes de implementar.

- [ ] **3.4** Telas de teoria (sem exercício): botão **Continuar** no mesmo lugar e tamanho.
- [ ] **3.5** Feedback de resposta em **painel que sobe do rodapé** (bottom sheet simples) com ícone, texto curto e o botão principal dentro dele.
- [ ] **3.6** Feedback tátil leve (`expo-haptics`) ao acertar/errar (opcional, com opção de desligar).

**Critérios de aceite**
- Qualquer ação principal pode ser feita com o polegar, sem esticar a mão ao topo da tela.

---

## 4. Nomenclaturas e textos de interface

- [ ] **4.1** Substituir todos os termos conforme a tabela da seção 3 do `00-VISAO-GERAL.md`.
- [ ] **4.2** Centralizar todos os textos em `i18n/ptBR.ts`. Rodar busca por palavras em inglês comuns (`Career`, `Path`, `Start`, `Next`, `Lesson`, `Lab`, `Streak`, `Hint`) e eliminar.
- [ ] **4.3** Revisar "trilha sem fim": se mantida, renomear para **Prática Livre** com subtítulo explicativo: *"Treine o que você já aprendeu, sem pressa e sem pontuação."* Se não houver conteúdo suficiente, **ocultar** (feature flag) até estar pronta.
- [ ] **4.4** Revisar textos de todos os botões, estados vazios e mensagens de erro: frases curtas, voz ativa, sem jargão, tom acolhedor.
- [ ] **4.5** Padronizar termos de gamificação em PT-BR: "sequência de dias", "pontos de experiência (XP)" → decidir se XP fica ou vira "pontos". Usar sempre o mesmo.

**Critérios de aceite**
- Nenhum texto de interface em inglês (exceto termos técnicos ensinados no conteúdo, sempre explicados).

---

## 5. Identidade visual por trilha

- [ ] **5.1** Criar `theme/tracks.ts` (ver cores em `00-VISAO-GERAL.md` §5).
- [ ] **5.2** Todo módulo/subcurso herda a cor da **trilha pai** automaticamente (`trackTheme[track.id]`). **Proibido** definir cor por módulo.
- [ ] **5.3** Aplicar a cor da trilha em: card da trilha, cards de módulo, header da lição, barra de progresso, botão principal, ícones, selos de conclusão.
- [ ] **5.4** Cada trilha tem um **ícone/ilustração** própria e consistente.
- [ ] **5.5** Modo escuro: se existir, validar contraste das cores da trilha; se não existir, **não implementar agora**.

**Critérios de aceite**
- Colocando dois módulos da mesma trilha lado a lado, a cor é **idêntica**.

---

## 6. Navegação e Home

- [ ] **6.1** Home mostra **somente duas trilhas**, na ordem: 1) **Letramento Digital**, 2) **Programação do Zero**.
- [ ] **6.2** O usuário novo vê um **destaque "Comece por aqui"** na trilha de Letramento Digital.
- [ ] **6.3** Cada trilha mostra: nome, descrição de 1 linha, nível ("Do zero"), duração estimada total, % concluído.
- [ ] **6.4** Barra inferior com no máximo 4 itens: **Trilhas · Caderno · Laboratório · Perfil**. Revisar ícones e rótulos.
- [ ] **6.5** Ao abrir o app pela 1ª vez: onboarding curto (3 telas) explicando "grátis", "funciona sem internet" e "lições de 5 a 10 minutos".

---

## 7. Acessibilidade mínima

- [ ] **7.1** `accessibilityLabel` e `accessibilityRole` em botões e opções.
- [ ] **7.2** Suporte a fonte maior do sistema sem quebrar layout (ver §1.7).
- [ ] **7.3** Contraste AA nos textos e botões.
- [ ] **7.4** Alvos de toque ≥ 48 dp.

---

## Checklist final do Sprint 2

- [ ] Safe area e rodapé corretos na matriz de testes (§1)
- [ ] Exercícios sem scroll desnecessário (§2)
- [ ] `PrimaryButton` padronizado e no rodapé (§3)
- [ ] Todos os textos em PT-BR e centralizados (§4)
- [ ] Cor única por trilha (§5)
- [ ] Home com duas trilhas na ordem correta + onboarding (§6)
- [ ] Acessibilidade mínima (§7)

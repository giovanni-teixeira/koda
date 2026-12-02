# Sprint 1 — Estabilidade e Bugs Críticos

**Objetivo:** o app abre, navega, registra respostas, avança e salva progresso corretamente. Nada trava.

**Pré-requisito:** ler `00-VISAO-GERAL.md`.
**Prioridade:** 🔴 Crítica (bloqueia todo o resto)

---

## 1. Fundação: progresso como fonte única da verdade

**Problema raiz provável:** vários bugs relatados (status de conclusão, downloads, header, botões travados) apontam para estado duplicado/local nas telas.

### Tarefas

- [ ] **1.1** Criar store global persistido de progresso (`state/progress.ts`) com o modelo:

```ts
type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed';

interface ProgressState {
  lessons: Record<string /* lessonId */, {
    status: LessonStatus;
    bestScore?: number;        // 0..1
    completedAt?: number;      // timestamp
    lastStepIndex?: number;    // para retomar
  }>;
  currentTrackId: string | null;
  // ações
  startLesson(lessonId: string): void;
  saveStep(lessonId: string, stepIndex: number): void;
  completeLesson(lessonId: string, score: number): void;
  resetAll(): void;
}
```

- [ ] **1.2** Persistir com `expo-sqlite` ou `react-native-mmkv` (preferir MMKV pela simplicidade). Hidratar o store **antes** de renderizar a navegação (tela de splash enquanto carrega).
- [ ] **1.3** Criar `services/progress.ts` com as **regras de desbloqueio** em um único lugar:
  - 1ª lição de cada módulo: `available` se o módulo anterior estiver `completed` (ou se for o 1º módulo).
  - Lição N+1 libera quando a lição N for `completed`.
  - Módulo `completed` quando todas as suas lições estiverem `completed`.
- [ ] **1.4** Remover qualquer `useState`/variável local que guarde "concluído", "desbloqueado" ou "baixado" nas telas. Telas apenas **leem** do store.

**Critérios de aceite**
- Concluir uma lição atualiza imediatamente a lista de lições, o card do módulo e a barra de progresso **sem recarregar a tela**.
- Fechar o app (kill) e reabrir mantém todo o progresso.
- Há testes unitários cobrindo as regras de desbloqueio (mínimo: 6 casos).

---

## 2. Downloads / Cache (bug: baixar 1 curso marca outros como baixados)

### Decisão a tomar (recomendada)

> **Opção A (recomendada para o teste):** embutir as 2 trilhas no APK (`assets`/`require` dos JSON) e **remover a tela e a lógica de download**. Remover também o botão "Liberar espaço" (não faz sentido sem downloads).
>
> **Opção B:** manter downloads por trilha e corrigir (abaixo).

### Se Opção A
- [ ] **2.A.1** Mover os JSON de conteúdo para dentro do bundle; carregar via módulo estático.
- [ ] **2.A.2** Remover rotas, componentes e chaves de storage de download.
- [ ] **2.A.3** Criar migração: ao abrir a nova versão, apagar chaves antigas de cache/download para não deixar estado inconsistente.

### Se Opção B (corrigir)
- [ ] **2.B.1** Estado de download **por `trackId`** (nunca flag global):

```ts
downloads: Record<trackId, { status: 'none'|'downloading'|'ready'|'error'; sizeBytes?: number; version?: string }>
```

- [ ] **2.B.2** Verificar a existência real dos arquivos no disco (`expo-file-system`) na inicialização; o status exibido deve refletir o disco, não só o que foi salvo.
- [ ] **2.B.3** "Liberar espaço" por trilha: apaga **só** os arquivos daquela trilha, atualiza o status para `none`, **mantém o progresso e o Caderno**. Confirmar com diálogo antes.
- [ ] **2.B.4** Mostrar tamanho ocupado por trilha.
- [ ] **2.B.5** Tratar download interrompido (sem rede, app fechado): status `error` com botão "Tentar de novo".

**Critérios de aceite**
- Baixar/remover a trilha A **nunca** altera o estado da trilha B (teste manual + teste unitário).
- Liberar espaço não apaga progresso nem anotações do Caderno.
- Estado correto após kill do app e após limpar cache pelo sistema.

---

## 3. Curso de Letramento Digital inacessível

- [ ] **3.1** Reproduzir o bug: abrir a trilha e a primeira lição; capturar o erro (logcat / Sentry local / `console.error`).
- [ ] **3.2** Verificar causas prováveis, nesta ordem:
  1. ID da trilha/lição divergente entre a lista e o JSON (typo, caixa, hífen vs. underscore).
  2. JSON ausente, malformado ou fora do schema.
  3. Dependência de download que nunca foi concluído (some com a Opção A).
  4. Exceção silenciosa em `useEffect` sem tratamento.
- [ ] **3.3** Criar **validação de conteúdo na build**: `npm run validate:content` que checa, para cada trilha: IDs únicos, referências válidas, schema (zod), todo exercício tem resposta correta e feedback, toda lição tem ao menos 1 passo de teoria.
- [ ] **3.4** Criar **tela de erro amigável** para conteúdo ausente ("Não conseguimos abrir esta lição. Voltar") com botão que **sempre** permite voltar. Nunca ficar em branco ou carregando para sempre.
- [ ] **3.5** Aplicar **timeout de carregamento (ex.: 8 s)** em qualquer tela que dependa de leitura de conteúdo.

**Critérios de aceite**
- Todas as lições de todas as trilhas abrem (script automatizado percorre todas e renderiza o 1º passo).
- Conteúdo inválido quebra a **build**, não o app do usuário.

---

## 4. Botões travados em fluxos de lição

### 4.1 Trilha Python — "Continuar" não funciona após responder (certo ou errado)
### 4.2 Trilha Full Stack — "Tentar novamente"/"Continuar" presos em carregando
### 4.3 "Orientação Socrática" não registra resposta e congela

> Como as trilhas Python/Full Stack ficam ocultas (D4) e a Orientação Socrática será substituída (Sprint 3), **o conserto aqui é na raiz comum: a máquina de estados do exercício.** Resolver uma vez para todos os tipos de exercício.

- [ ] **4.4** Implementar o fluxo de cada exercício como **máquina de estados explícita**:

```
idle -> answered(selecionou/digitou) -> checking -> correct | incorrect -> (continuar | tentar de novo) -> idle(próximo)
```

  - Usar `useReducer` ou XState. **Proibido** controlar o fluxo com vários booleanos soltos (`isLoading`, `isDone`, `isWrong`...).
  - Cada transição tem **uma** função; botões só ficam habilitados nos estados em que a ação é válida.
- [ ] **4.5** `checking` deve ser **síncrono e local** (comparação com a resposta no JSON). Sem `await` de rede. Se houver `async`, usar `try/finally` garantindo sair do estado de carregamento.
- [ ] **4.6** "Tentar novamente" volta ao estado `idle` do **mesmo** exercício, limpando a seleção e o feedback.
- [ ] **4.7** "Continuar" avança para o próximo passo **e** chama `saveStep` (progresso). Ao fim da lição, chama `completeLesson`.
- [ ] **4.8** Prevenir duplo toque (debounce/`disabled` imediato) para não pular passos.
- [ ] **4.9** Remover o botão "Orientação Socrática" atual (substituído por "Me dê uma pista" no Sprint 3).
- [ ] **4.10** Testes unitários da máquina de estados (todas as transições + transições inválidas ignoradas).

**Critérios de aceite**
- Em **qualquer** tipo de exercício, errar e acertar leva a um botão de continuar que funciona na 1ª vez.
- Tentar novamente funciona quantas vezes forem necessárias.
- Nenhum estado em que o usuário fique sem ação possível.

---

## 5. Header com nome de trilha anterior

- [ ] **5.1** O título do header deve ser **derivado da rota/parâmetros atuais** (`trackId`, `moduleId`, `lessonId`) ou de `navigation.setOptions` dentro de `useLayoutEffect` **por tela** — nunca de uma variável global "trilha atual" que não é atualizada.
- [ ] **5.2** Definir o que cada tela mostra:
  - Home: "Trilhas de Aprendizado"
  - Trilha: nome da trilha
  - Módulo: nome do módulo
  - Lição: nome do módulo + barra de progresso da lição (sem nome de trilha antiga)
- [ ] **5.3** Ao trocar de trilha, resetar a pilha de navegação do fluxo da trilha (`navigation.reset`) para não herdar telas antigas.

**Critérios de aceite**
- Navegar Trilha A → voltar → Trilha B: o header **nunca** mostra o nome de A.
- Testado com navegação rápida (toques repetidos) e com botão voltar do Android.

---

## 6. Status de conclusão não atualiza

*(Resolvido pelo §1; aqui ficam as verificações específicas.)*

- [ ] **6.1** Ao completar a lição: lição → `completed`, próxima → `available`, módulo recalculado.
- [ ] **6.2** Visual: ícone ✔ + cor da trilha + texto acessível ("Concluída") na lição e no módulo.
- [ ] **6.3** Ao voltar da lição para a lista, a lista mostra o novo estado **sem pull-to-refresh**.
- [ ] **6.4** Concluir um módulo exibe uma tela/animação curta de celebração e leva ao próximo módulo.
- [ ] **6.5** Permitir **refazer** lição concluída sem perder o status `completed` (guardar `bestScore`).

**Critérios de aceite**
- Fluxo completo teste: concluir 3 lições seguidas, matar o app, reabrir → 3 ✔ e a 4ª liberada.

---

## 7. Resiliência geral

- [ ] **7.1** `ErrorBoundary` global com tela de recuperação ("Algo deu errado. Voltar ao início") — nunca tela branca.
- [ ] **7.2** Log local de erros (arquivo ou store) acessível em "Configurações → Relatar problema" (gera texto para copiar/compartilhar). Útil nos testes com usuários.
- [ ] **7.3** Versão do app e versão do conteúdo visíveis em Configurações.

---

## Checklist final do Sprint 1

- [ ] Progresso persistente e único (§1)
- [ ] Downloads resolvidos ou removidos (§2)
- [ ] Todas as lições abrem + validação de conteúdo (§3)
- [ ] Máquina de estados dos exercícios sem travamentos (§4)
- [ ] Header correto (§5)
- [ ] Status de conclusão atualiza (§6)
- [ ] ErrorBoundary e log local (§7)
- [ ] Teste em Modo Avião + kill/reabrir

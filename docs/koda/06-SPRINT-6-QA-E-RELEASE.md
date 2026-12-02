# Sprint 6 — QA, Performance e Release do Teste

**Objetivo:** gerar um APK estável, leve e testado, e preparar a rodada de testes com usuários reais.

**Pré-requisito:** Sprints 1 a 3 concluídos e conteúdo mínimo dos Sprints 4 e 5 (ver "núcleo mínimo" de cada um).
**Prioridade:** 🟡 Final (gate de liberação)

---

## 1. Testes automatizados

- [ ] **1.1** Testes unitários: regras de progresso, máquina de estados do exercício, validação de respostas por tipo, execução do `codeRunner`.
- [ ] **1.2** `npm run validate:content` roda em **CI** (GitHub Actions) a cada push. Falha = build bloqueada.
- [ ] **1.3** Teste "percorre tudo": script que abre cada lição de cada trilha, avança por todos os passos respondendo corretamente e confirma `completed`. Roda em CI (ex.: Jest + React Native Testing Library).
- [ ] **1.4** Executar todas as `solution` dos `code_challenge` contra seus `tests` (já no validador, Sprint 5 §3.2).
- [ ] **1.5** Lint + TypeScript sem erros (`tsc --noEmit`).

---

## 2. Checklist de QA manual

Executar em **pelo menos 3 aparelhos**, incluindo 1 Android simples (2–3 GB de RAM, Android 9–11).

### 2.1 Fluxos principais
- [ ] Primeira abertura: onboarding aparece, depois Home com 2 trilhas na ordem correta
- [ ] Abrir Letramento Digital → 1ª lição → concluir → próxima libera
- [ ] Abrir Programação do Zero → lição de código → concluir
- [ ] Errar e acertar em todos os tipos de exercício: botão continua funcionando
- [ ] Pistas (3 níveis) e "Ver explicação"
- [ ] Salvar resumo no Caderno; editar nota; reabrir app e ver a nota
- [ ] Laboratório: executar código, erro de sintaxe, loop infinito (timeout), `console.log`
- [ ] Sair no meio da lição e retomar do mesmo ponto
- [ ] Concluir módulo completo: selo + próximo módulo

### 2.2 Regressão dos bugs reportados
- [ ] Downloads/cache: sem inconsistência (ou tela removida)
- [ ] Letramento Digital abre
- [ ] Botão continuar funciona em todas as lições
- [ ] Header mostra a trilha/módulo corretos
- [ ] Status de conclusão atualiza imediatamente
- [ ] Rodapé nunca cortado (3 botões e gestos)
- [ ] Sem scroll desnecessário nos exercícios
- [ ] Nenhum texto em inglês na interface
- [ ] Cores idênticas dentro da mesma trilha
- [ ] Sem vidas em lugar nenhum
- [ ] Caderno continua funcionando offline (ponto positivo, não pode regredir)

### 2.3 Condições adversas
- [ ] **Modo Avião** durante todo o fluxo
- [ ] Matar o app durante a lição e reabrir
- [ ] Pouco armazenamento no aparelho
- [ ] Fonte do sistema grande
- [ ] Rotação (travada em retrato)
- [ ] Voltar do Android em todas as telas
- [ ] Toques repetidos rápidos (duplo toque)
- [ ] Bateria baixa / economia de energia ligada

---

## 3. Performance e tamanho

Metas para aparelho simples:

| Métrica | Meta |
|---------|------|
| Tempo de abertura (a frio) | ≤ 3 s |
| Abertura de lição | ≤ 500 ms |
| Resposta ao toque | sem travadas perceptíveis (60 fps nas telas de lição) |
| Tamanho do APK | ≤ 50 MB (ideal ≤ 35 MB) |
| Uso de RAM | ≤ 250 MB |

- [ ] **3.1** Habilitar **Hermes** (padrão no Expo atual) e **minificação** em release.
- [ ] **3.2** Imagens em **WebP**, redimensionadas; sem assets não usados.
- [ ] **3.3** Gerar APKs separados por arquitetura (`abiFilters`/EAS) se o tamanho passar da meta; manter um APK universal para distribuição simples.
- [ ] **3.4** Listas longas com `FlatList` (nunca `ScrollView` + map) e `memo` em itens.
- [ ] **3.5** Carregar o JSON de **uma lição por vez**, não a trilha inteira, na abertura da lição.
- [ ] **3.6** Perfil no aparelho simples (React DevTools / Flipper / `adb shell dumpsys`) e corrigir os piores pontos.

---

## 4. Geração do APK

- [ ] **4.1** Configurar `eas.json` com perfil `preview` para APK:

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": { "android": { "buildType": "app-bundle" } }
  }
}
```

- [ ] **4.2** Comando: `eas build -p android --profile preview`
- [ ] **4.3** Definir `version` e `android.versionCode` no `app.json` e **incrementar a cada build de teste**.
- [ ] **4.4** Assinatura: guardar o **keystore** em local seguro (backup). Perder = não conseguir atualizar o app instalado.
- [ ] **4.5** Confirmar que o app **não pede permissões desnecessárias** (ideal: nenhuma, nem internet). Revisar `AndroidManifest`.
- [ ] **4.6** Nome do pacote definitivo (`com.<organização>.koda`) **antes** do 1º teste, para não quebrar atualizações depois.
- [ ] **4.7** Ícone, splash e nome do app finais.
- [ ] **4.8** Instruções simples de instalação para o testador: baixar APK → permitir "fontes desconhecidas" → instalar → abrir.

---

## 5. Rodada de teste com usuários

### 5.1 Preparação
- [ ] Recrutar **8 a 12 testadores**, em perfis: nunca usou computador (3), ensino médio (4), adulto iniciante (2), pessoa com Android simples (≥ 3).
- [ ] Preparar **formulário curto** (5 min) e **roteiro de tarefas**:
  1. Instalar e abrir o app
  2. Fazer a 1ª lição do Letramento Digital
  3. Fazer 1 lição de programação
  4. Salvar um resumo no Caderno
  5. Usar o app em Modo Avião
- [ ] Botão **"Relatar problema"** (Sprint 1 §7.2) funcionando.

### 5.2 Perguntas do formulário
- Conseguiu fazer tudo sem ajuda? Onde travou?
- Alguma explicação ficou confusa? Qual?
- As dicas ajudaram sem entregar a resposta?
- O botão e o texto estavam fáceis de ler/tocar?
- Faltou algo? Sobrou algo?
- De 0 a 10, o quanto recomendaria?
- Quanto tempo levou cada lição?

### 5.3 Métricas (locais, sem rede; ver §6)
- Taxa de conclusão por lição
- Pistas usadas por exercício
- Exercícios com mais erros
- Tempo médio por lição
- Onde as pessoas abandonam

### 5.4 Critérios de sucesso para liberar a versão geral
- [ ] ≥ 80% dos testadores concluíram a 1ª lição sem ajuda
- [ ] 0 travamentos em fluxo de lição
- [ ] Nota média ≥ 8
- [ ] Nenhum bug crítico aberto
- [ ] Todos os exercícios com > 70% de erro revisados (provável problema de texto)

---

## 6. Métricas offline e privacidade

- [ ] **6.1** Coletar estatísticas **apenas no aparelho** (store local): lições concluídas, pistas usadas, erros por exercício, tempo por lição.
- [ ] **6.2** Tela escondida (ou botão em Configurações) **"Exportar dados do teste"**: gera um arquivo/texto que o testador envia por WhatsApp/e-mail. Sem identificar a pessoa (sem nome, sem telefone, sem ID do aparelho).
- [ ] **6.3** Texto de transparência: "Seus dados ficam no seu celular. Nada é enviado sem você escolher compartilhar."
- [ ] **6.4** Se no futuro houver telemetria online, será **opt-in**, e só após decisão explícita do time (considerar a LGPD).

---

## 7. Documentação para o time

- [ ] `README.md`: como rodar, buildar, validar conteúdo, gerar APK.
- [ ] `docs/CONTEUDO.md`: como escrever e adicionar lições (schema + exemplo).
- [ ] `docs/GUIA-DE-ESTILO.md`: tom e regras de texto.
- [ ] `CHANGELOG.md`: um registro por build de teste.
- [ ] Lista de **bugs conhecidos** e backlog pós-teste.

---

## 8. Backlog pós-teste (não fazer agora)

Para evitar escopo extra antes do teste:

- Trilhas adicionais (Python, Full Stack, IA aprofundada), só depois de revisar com a mesma qualidade
- Versão iOS
- Gerenciador de downloads por trilha
- Conta de usuário / sincronização na nuvem
- Ranking entre usuários
- Certificados de conclusão
- Modo escuro

---

## Checklist final do Sprint 6 (gate de liberação do teste)

- [ ] Testes automatizados e CI verdes (§1)
- [ ] QA manual completo em ≥ 3 aparelhos, incluindo um simples (§2)
- [ ] Metas de performance e tamanho atingidas (§3)
- [ ] APK assinado, com `versionCode` e pacote definitivos (§4)
- [ ] Roteiro e formulário prontos; botão de relatar problema funcionando (§5)
- [ ] Métricas locais e exportação de dados (§6)
- [ ] Documentação mínima (§7)

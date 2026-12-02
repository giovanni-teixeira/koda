# Base de Conhecimento do Koda — de onde vem o conteúdo

> Complementa os Sprints 4 e 5. Antes de escrever qualquer lição, o módulo precisa ter sua **pasta de conhecimento** pronta (§3) e as **fontes** registradas (§4).

## 1. Princípios

1. **Fonte → conhecimento → lição.** Nunca escrever a lição direto da cabeça ou direto de um texto. Primeiro consolida-se o conhecimento do módulo, depois escreve-se a lição com palavras próprias.
2. **Fatos podem ser usados; texto alheio não.** O app grava a *ideia* e escreve a própria explicação. Não copiar nem adaptar frases, esquemas ou exercícios das fontes.
3. **Conteúdo sensível a mudança** (golpes, Pix, privacidade/LGPD, IA, segurança) exige **fonte oficial + data de revisão**.
4. **Toda lição tem ficha de fonte** (§4) e passa por revisão humana antes de entrar no app.
5. **Nenhuma fonte substitui o teste com público real.** Fonte garante que está *certo*; teste garante que está *compreensível*.

## 2. Fontes por trilha

> **Licenças:** abaixo está o que eu conheço de cada fonte. **Confirme a licença atual no site de cada uma antes de usar**, porque mudam. Marquei com ✅ o que foi conferido na elaboração deste documento.

### 2.1 Referenciais curriculares (para definir *o que ensinar*)

| Fonte | Para quê | Uso |
|-------|----------|-----|
| **BNCC Computação** (Parecer CNE/CEB 2/2022 + Resolução CNE/CEB 1/2022) ✅ | Eixos **Pensamento Computacional, Mundo Digital e Cultura Digital**. Base legal e pedagógica brasileira; justifica o escopo das duas trilhas | Mapear cada módulo a um eixo |
| **Diretrizes de Ensino de Computação na Educação Básica (SBC)** | Detalha habilidades por faixa etária (inclui ensino médio) | Calibrar nível e profundidade |
| **Currículo de Referência em Tecnologia e Computação (CIEB)** | Organização por eixos e habilidades | Conferir lacunas do currículo |
| **DigComp 2.2 (Comissão Europeia)** | Competências digitais de cidadãos (informação, comunicação, segurança, resolução de problemas) | Checklist de cobertura do Letramento Digital |

**Mapeamento sugerido (conferir com o texto oficial):**

| Eixo BNCC Computação | Onde aparece no Koda |
|----------------------|----------------------|
| Pensamento Computacional | Programação do Zero, M1 a M9 |
| Mundo Digital | Letramento M1 a M5 (hardware, SO, arquivos, redes) |
| Cultura Digital | Letramento M6 a M8 (segurança, privacidade, convivência, IA) |

### 2.2 Trilha 1 — Letramento Digital

| Módulo | Fontes primárias (oficiais) | Fontes de apoio |
|--------|-----------------------------|-----------------|
| M1–M3 Tecnologia, hardware, SO | BNCC Computação; DigComp | Documentação oficial de Android/Windows (conceitos gerais); Wikipédia pt como *mapa de termos*, nunca como texto-base |
| M4 Arquivos e pastas | Documentação oficial dos sistemas | — |
| M5 Internet e redes | Material educativo do NIC.br/CGI.br; gov.br | Cetic.br (pesquisa TIC Domicílios) para contextualizar uso real |
| M6 Segurança digital | **Cartilha de Segurança para Internet (CERT.br)** ✅; Banco Central (orientações de Pix e golpes); Febraban; Senacon/Procon; SaferNet | Fascículos da Cartilha |
| M7 Privacidade | **Lei 13.709/2018 (LGPD)** e guias da **ANPD**; Marco Civil da Internet | Fascículo de privacidade da Cartilha |
| M8 IA | Guias da UNESCO sobre IA e educação; documentos oficiais brasileiros e de órgãos de proteção de dados | Boas práticas publicadas pelos próprios fornecedores de IA (como *exemplos*, não como verdade) |

### 2.3 Trilha 2 — Programação do Zero

| Módulo | Fontes primárias | Fontes de apoio |
|--------|------------------|-----------------|
| M1 Pensamento computacional | BNCC Computação; Diretrizes SBC | **Computação Desplugada** / CS Unplugged (atividades sem computador) |
| M2–M7 JavaScript | **MDN Web Docs** (linguagem), **especificação ECMAScript** (casos duvidosos) | *Eloquent JavaScript*, javascript.info (para *ordem didática*, não para copiar) |
| M8 Depuração | MDN (tipos de erro) | — |
| M9 Projeto | Elaboração própria | Code.org / CS50 (para *estrutura pedagógica* de projetos) |
| Pedagogia geral | Padrão "prever → completar → escrever" | Materiais abertos do Code.org e do CS50 |

### 2.4 Licenças: o que isso muda na prática

| Licença | Significa | Como o Koda lida |
|---------|-----------|------------------|
| **CC BY-NC-ND** (ex.: Cartilha CERT.br) ✅ | Atribuição, uso não comercial, **proibido criar obras derivadas** | Usar **só como referência de fatos**. **Não** adaptar, traduzir nem resumir trecho a trecho. Escrever texto original e citar na tela "Fontes" |
| **CC BY-NC-SA** (ex.: slides/fascículos do CERT.br ✅) | Pode adaptar, sem fins comerciais, **compartilhando sob a mesma licença** | Evitar adaptar: obrigaria o conteúdo derivado a herdar a licença |
| **CC BY-SA** (ex.: MDN) | Pode adaptar, **com a mesma licença** | Idem: usar como referência, escrever com palavras próprias |
| **CC BY-NC** | Sem uso comercial | Cuidado: "gratuito hoje" não garante gratuito para sempre |
| Documentos oficiais (leis, resoluções, gov.br) | Em geral uso livre com citação | Preferir como fonte primária |

> **Regra do projeto:** *todo* conteúdo do Koda é **original** e **da Coditec**, escrito com palavras próprias a partir de fatos. Assim o app pode mudar de modelo (parceria, cobrança, versão institucional) sem pendência de licença. Citar as fontes, sim; copiar ou adaptar texto, não.

## 3. Pasta de conhecimento por módulo

Criar no repositório (separada do app) `knowledge/<trilha>/<modulo>.md`, com este modelo:

```md
# <ID do módulo> — <nome>

## Objetivo de aprendizagem
O que a pessoa consegue fazer ao final (verbos observáveis).

## Eixo curricular / competências
(BNCC Computação, DigComp)

## Conceitos-chave (máx. 10)
- Termo — definição em 1 linha (nas nossas palavras)

## Glossário (jargões que serão explicados ao aluno)
- Termo — explicação simples — exemplo do cotidiano brasileiro

## Equívocos comuns de iniciante
- "Acha que X, mas na verdade Y" → vira distrator com `whyWrong` nos exercícios

## Situações reais para os ganchos
- (WhatsApp, Pix, boleto, golpe do falso suporte, formulário de emprego...)

## Pré-requisitos
- Lições/módulos que devem vir antes

## Fontes
- ID da fonte, link, data de acesso, licença, nível (A/B/C)

## Revisão
- Última revisão: AAAA-MM-DD · Revisor: nome · Próxima revisão: AAAA-MM-DD
```

## 4. Ficha de fonte por lição (entra no schema do Sprint 3)

Adicionar ao tipo `Lesson`:

```ts
sources: {
  id: string;            // ex: "cert-cartilha"
  title: string;
  url?: string;
  license: string;       // ex: "CC BY-NC-ND 4.0", "domínio público", "lei"
  tier: 'A' | 'B' | 'C'; // A = oficial/norma/lei; B = educacional reconhecida; C = apoio
  accessedAt: string;    // AAAA-MM-DD
}[];
review: { lastReviewedAt: string; reviewer: string; nextReviewAt?: string };
```

Regras do validador (`validate:content`):
- Toda lição tem **≥ 1 fonte**.
- Lições dos módulos **sensíveis** (Letramento M6, M7, M8) exigem **≥ 1 fonte nível A** e `nextReviewAt` ≤ 6 meses.
- Falha a build se `lastReviewedAt` estiver vazio.

**Tela "Fontes e créditos"** em Configurações: lista as fontes usadas por trilha, com título e link, e aviso: *"Conteúdo original escrito pela equipe, com base nas fontes acima."*

## 5. Fluxo de produção de uma lição

```
1. Conhecimento do módulo pronto (§3)                 [responsável: conteúdo]
2. Rascunho da lição no schema, com ficha de fonte    [conteúdo, podendo usar IA como apoio de rascunho]
3. Conferência factual com fonte nível A              [revisor técnico]
4. Passa no guia de estilo (Sprint 3 §4)              [revisor de texto]
5. Teste com 2–3 pessoas do público                   [produto]
6. Ajustes → entra no app com data de revisão
```

> **Uso de IA na produção:** pode ajudar a rascunhar e a sugerir distratores e exemplos **durante a produção**, nunca no app em tempo de execução (D6). Todo rascunho de IA passa pelos passos 3 a 5. IA não é fonte.

## 6. Manutenção

| O que | Frequência |
|-------|-----------|
| Módulos de golpes, Pix, privacidade e IA | A cada **6 meses** (mudam rápido) |
| Módulos de hardware/SO/arquivos | A cada 12 meses |
| JavaScript (sintaxe base) | A cada 12 meses (a base é estável) |
| Links e licenças das fontes | A cada release |

Manter `CHANGELOG-CONTEUDO.md` com o que mudou e por quê.

## 7. Checklist para considerar a base "pronta"

- [ ] Referenciais curriculares lidos e módulos mapeados aos eixos (§2.1)
- [ ] Pasta de conhecimento criada para cada módulo, na ordem de produção do Sprint 4/5 (§3)
- [ ] Licença de cada fonte confirmada no site e registrada (§2.4)
- [ ] Fontes nível A identificadas para M6, M7 e M8 do Letramento
- [ ] Schema atualizado com `sources` e `review` + validador (§4)
- [ ] Tela "Fontes e créditos" no app
- [ ] Responsáveis definidos: conteúdo, revisor técnico, revisor de texto

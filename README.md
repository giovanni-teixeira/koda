# Koda — Plataforma Mobile Offline-First de Letramento Digital e Programação

![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=000)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=fff)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=fff)
![Tests](https://img.shields.io/badge/Tests-114_passing-22C55E)
![License](https://img.shields.io/badge/License-MIT-blue)

> **Aplicativo educacional gamificado, acessível e offline-first para ensino de Letramento Digital e Programação do Zero — desenvolvido em React Native + Expo + TypeScript.**

O **Koda** foi projetado para democratizar o aprendizado de tecnologia para iniciantes em dispositivos móveis Android/iOS/Web, combinando **microlearning**, **feedback pedagógico imediato**, **tutor socrático offline (Koda Âmbar)** e uma **IDE mobile integrada com execução segura em sandbox**.

---

## Principais Funcionalidades

- **100% Offline-First com Sync em Nuvem:** toda a progressão (lições, módulos, XP, ofensivas diárias, caderno de notas, dicionário e scripts) persiste localmente com `Zustand + AsyncStorage`, com download granular por módulo e sincronização opcional via Firebase Auth + Cloud Firestore REST API.
- **Motor de Lições Interativo (State Machine):** máquina de estados determinística (`src/services/exerciseStateMachine.ts`) com teoria guiada, múltipla escolha, preenchimento de código e desafios práticos — sem sistema punitivo de vidas, com explicações construtivas (`whyWrong`) para cada alternativa incorreta.
- **Koda Âmbar (Tutor Socrático Contextual):** sistema de pistas progressivas em 3 níveis que orienta o raciocínio do estudante sem revelar a resposta literal, funcionando inclusive sem conexão com a internet.
- **Koda IDE (Playground Mobile com Sandbox):** editor de código offline com teclado auxiliar para desenvolvedores (`{}`, `()`, `;`, `=>`), múltiplos scripts salvos (`ideWorkspace.ts`), snippets de onboarding, proteção contra loops infinitos (`sandbox.ts`) e tradução didática de erros (`ReferenceError`, `TypeError`, etc.) para PT-BR.
- **Retenção e Revisão Ativa:** aba **Praticar** com banco de questões complexas, meta diária de 200 XP e modo de revisão interativo, **Dicionário Dev** integrado às lições e **Caderno Digital** organizado por tópicos.
- **Gamificação e Personalização:** sistema de ofensiva diária com proteção de fuso horário local, ranking semanal/geral consistente, galeria de conquistas e editor de avatar com 64 combinações 2D (cores, fundos e acessórios).
- **Acessibilidade e Tema Adaptativo:** modo claro/escuro com validação automatizada de contraste WCAG (`>= 4.5:1`), feedback sonoro com proteção anti-loop e layout responsivo para smartphones e tablets.

---

## Números do Projeto

| Métrica | Valor |
| --- | --- |
| Trilhas / Cursos | **14** (destaque: Letramento Digital e Programação do Zero) |
| Módulos Estruturados | **56** |
| Lições Canônicas | **171** |
| Exercícios Práticos | **284** |
| Feedbacks Pedagógicos (`whyWrong`) | **480** |
| Fontes Oficiais Catalogadas | **11** (CERT.br, BCB/Pix, LGPD/ANPD, BNCC etc.) |
| Suíte de Testes Automatizados | **114 testes em 21 suítes** (`0 falhas`) |

---

## Arquitetura do Projeto

```text
koda/
├── app/                         # Roteamento baseado em arquivos (Expo Router)
│   ├── (auth)/login.tsx         # Autenticação (E-mail/Senha, SMS, Google OAuth)
│   ├── (tabs)/                  # Navegação principal em abas
│   │   ├── index.tsx            # Trilha de aprendizado e timeline de missões
│   │   ├── practice.tsx         # Central de prática e revisão espaçada
│   │   ├── leaderboard.tsx      # Ranking semanal/geral e galeria de conquistas
│   │   ├── playground.tsx       # Koda IDE (editor, terminal e caderno)
│   │   └── profile.tsx          # Perfil, editor de avatar e configurações
│   ├── lesson/[id].tsx          # Motor interativo de lições
│   ├── achievements.tsx         # Tela completa de conquistas
│   └── _layout.tsx              # Layout raiz, fontes, tema e ErrorBoundary
├── src/
│   ├── components/              # Componentes reutilizáveis (Mascote, Modais, Teclado Dev)
│   ├── content/                 # Schema Zod canônico de validação pedagógica
│   ├── data/                    # Trilhas, dicionário dev, snippets, avatares e fontes
│   ├── i18n/                    # Mensagens e feedbacks em PT-BR
│   ├── services/                # Regras de negócio, sandbox, auth, Firestore, progresso e testes
│   ├── store/                   # Zustand store com persistência offline e migrações
│   ├── theme/                   # Tokens visuais, dark/light mode e auditoria de contraste
│   └── utils/                   # Motor de efeitos sonoros com política de recompensa e anti-loop
├── scripts/                     # Validação de conteúdo, geradores de trilha e seed Firestore
├── docs/koda/                   # Documentação de engenharia, sprints, auditoria e ADRs
├── knowledge/                   # Base de conhecimento pedagógica e matrizes curriculares
├── landing-page/                # Landing page estática de divulgação do projeto
├── store-assets/                # Ícones adaptativos, feature graphics e templates de e-mail
└── assets/                      # Fontes (Nunito/Geomanist), ilustrações, avatares e áudio
```

---

## Stack Tecnológica

- **Mobile & Web:** React Native `0.88`, Expo `SDK 58`, Expo Router, React `19`
- **Linguagem & Validação:** TypeScript (Strict Mode), Zod `v4`
- **Estilização:** NativeWind `v4` (Tailwind CSS), Lucide Icons, React Native SVG, Reanimated
- **Estado & Persistência:** Zustand `v5` + AsyncStorage
- **Backend / Cloud (Opcional):** Firebase Authentication + Cloud Firestore REST API
- **Testes & Qualidade:** Node Test Runner via `tsx --test`, auditoria automatizada de schema e conteúdo (`validate:content`)
- **Build & Distribuição:** Expo Application Services (`eas.json`)

---

## Como Executar Localmente

### Pré-requisitos
- Node.js `20+`
- `npm`
- App **Expo Go** no dispositivo móvel ou navegador moderno (para execução Web)

### 1. Clonar e instalar dependências
```bash
git clone https://github.com/giovanni-teixeira/koda.git
cd koda
npm install
```

### 2. Configurar variáveis de ambiente (opcional para sync em nuvem)
O aplicativo funciona **100% offline** sem configuração adicional. Para habilitar autenticação Firebase e sincronização com Cloud Firestore:

```bash
cp .env.example .env
cp google-services.example.json google-services.json
```

Preencha as chaves do seu projeto Firebase no arquivo `.env` (e em `google-services.json` para builds Android nativos).

### 3. Iniciar o servidor de desenvolvimento
```bash
npm start
```

- Pressione `a` para Android, `i` para iOS ou `w` para abrir no navegador.

---

## Testes e Verificação de Qualidade

```bash
# Executar os 114 testes unitários (21 suítes)
npm test

# Verificação estática de tipos (TypeScript Strict)
npm run typecheck

# Auditoria canônica das trilhas, lições, exercícios e fontes oficiais
npm run validate:content
```

---

## Build de Produção (Android APK)

```bash
npx eas-cli build -p android --profile preview
```

---

## Documentação de Engenharia

Toda a documentação técnica e de produto está organizada em [`docs/koda/`](docs/koda/):
- [`00-VISAO-GERAL.md`](docs/koda/00-VISAO-GERAL.md) — Arquitetura, decisões pedagógicas e visão do produto
- [`DECISIONS.md`](docs/koda/DECISIONS.md) — Registro de decisões arquiteturais (ADRs)
- [`AUDITORIA.md`](docs/koda/AUDITORIA.md) — Auditorias técnicas e critérios de qualidade

---

## Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE) para mais informações.

---

Desenvolvido por **Giovanni Teixeira** · [GitHub](https://github.com/giovanni-teixeira)

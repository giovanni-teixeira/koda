# Base de Conhecimento e Matriz Curricular do Koda

Este diretório contém a **Base de Conhecimento** consolidada de todos os módulos das duas trilhas canônicas do Koda, conforme a especificação em `07-BASE-DE-CONHECIMENTO.md`.

---

## 1. Princípios de Qualidade Editorial e Pedagógica

1. **Fonte → Conhecimento → Lição:**
   Nenhuma lição é escrita diretamente da cabeça ou copiada de terceiros. Primeiro consolida-se a matriz de conhecimento do módulo, com conceitos, equívocos comuns e referências oficiais. A lição é então redigida com redação 100% própria e vocabulário direto para jovens brasileiros.
2. **Propriedade Intelectual e Originalidade:**
   Fatos científicos e regras do mundo digital são universais; textos alheios não. O Koda utiliza apenas fatos comprovados e constrói suas próprias metáforas, ganchos e exercícios. Todo o conteúdo é propriedade da **Coditec**.
3. **Módulos Sensíveis e Fontes Nível A:**
   Temas com implicações legais, financeiras e de segurança (Segurança Digital, Golpes de Pix, LGPD e IA) exigem obrigatoriamente **fontes oficiais de Nível A** (CERT.br, Banco Central do Brasil, ANPD, UNESCO) e ciclo de revisão semestral.
4. **Sem IA em Tempo de Execução (D6):**
   Nenhum texto didático é gerado de forma sintética ou não supervisionada por inteligência artificial em tempo de execução no celular do estudante.

---

## 2. Mapeamento aos Eixos da BNCC Computação

| Eixo BNCC Computação | Trilha do Koda | Módulos Abrangidos | Foco Pedagógico |
|----------------------|----------------|--------------------|-----------------|
| **Pensamento Computacional** | Trilha 2: Programação do Zero | M1 a M9 | Decomposição, algoritmos, reconhecimento de padrões, lógica de programação em JavaScript e depuração. |
| **Mundo Digital** | Trilha 1: Letramento Digital | M1 a M5 | Hardware, sistemas operacionais, arquivos, armazenamento em nuvem, internet e redes. |
| **Cultura Digital** | Trilha 1: Letramento Digital | M6 a M8 | Segurança contra fraudes cibernéticas, proteção de dados pessoais (LGPD), cidadania digital e uso ético de inteligência artificial. |

---

## 3. Estrutura dos Arquivos de Conhecimento

Cada módulo em `knowledge/<trilha>/<modulo>.md` segue o padrão canônico:
* **Objetivo de Aprendizagem:** Habilidades concretas e observáveis.
* **Eixo Curricular / Competências:** BNCC Computação e DigComp 2.2.
* **Conceitos-Chave:** Definições diretas e livres de jargões inacessíveis.
* **Glossário ("Palavras Novas"):** Termos técnicos explicados antes do uso.
* **Equívocos Comuns de Iniciante:** Dúvidas reais que fundamentam os distratores e o feedback explicativo `whyWrong`.
* **Ganchos do Cotidiano Brasileiro:** Situações palpáveis (WhatsApp, Pix, boletos, bateria, recarga de celular).
* **Fontes Oficiais:** Registro formal de ID, licença, URL e nível (Tier A/B/C).
* **Ciclo de Revisão:** Histórico e data da próxima inspeção técnica.

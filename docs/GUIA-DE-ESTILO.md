# Guia de Estilo Pedagógico e Editorial do Koda

Este guia define as regras de redação de todo o conteúdo didático do app Koda. O objetivo é garantir um texto acolhedor, direto, 100% em português do Brasil e compreensível por jovens e iniciantes do zero absoluto.

---

## 1. Princípios Fundamentais

1. **Escrever para um colega de 15 anos**:
   - Imagine que você está explicando o assunto pessoalmente para um estudante do ensino médio que nunca teve contato com tecnologia.
   - Linguagem clara, sem afetação acadêmica e sem infantilizar.

2. **Frases curtas e ativas**:
   - Frases com até **20 palavras**.
   - Prefira ordem direta: *Sujeito + Verbo + Complemento*.
   - Use verbos no imperativo positivo e concreto (*"Abra o app"*, *"Guarde o valor"*).

3. **Exemplo antes da teoria formal**:
   - Sempre mostre primeiro uma situação palpável do cotidiano antes da definição técnica.
   - *Exemplo correto:* "Variável é como uma caixa com etiqueta onde você guarda um dado para usar depois."
   - *Exemplo a evitar:* "Uma variável é uma alocação contígua no espaço de endereçamento de memória RAM."

4. **Contexto cotidiano brasileiro**:
   - Use exemplos que façam parte da realidade dos estudantes no Brasil:
     - Enviar um Pix, mandar áudio no WhatsApp, recarregar créditos no celular pré-pago.
     - Tirar foto com o celular, pagar boleto, autenticar com biometria.
     - Identificar golpes comuns (falso suporte do banco, link falso de promoção).

5. **Uma ideia por tela (máximo ~60 palavras)**:
   - Cada tela de teoria deve tratar de apenas um conceito.
   - Se um assunto exigir mais explicações, divida em duas telas em vez de criar um bloco longo de texto.

---

## 2. Tratamento de Jargões Técnicos

- **Regra de ouro:** Todo jargão (*console, hash, terminal, algoritmo, bit, byte, variável, função*) deve ser explicado **na primeira vez em que aparece**.
- Use o bloco especial `jargon` ("Palavra nova") no schema de conteúdo:
  - Nome do termo.
  - O que significa em português claro (1 linha).
  - Um exemplo prático.
- Para o Console/Terminal: sempre explicar visualmente o que é (a tela preta onde o programa fala com você), o que é o *prompt* e como ler uma saída antes de cobrar qualquer linha de código.

---

## 3. Palavras e Expressões Proibidas

Evite o tom prolixo de geradores de texto e manuais corporativos.

| Expressão a Evitar | Como Substituir |
|--------------------|-----------------|
| "É importante ressaltar que..." | Vá direto ao ponto: "Lembre-se: ..." |
| "Vale destacar / cabe frisar" | Apresente a informação diretamente |
| "Em suma / Em síntese / Dessarte" | "Resumindo:" ou "Na prática:" |
| "Dessa forma / Outrossim" | Use "Por isso," ou "Assim," |
| Tríades vazias de adjetivos | Use um único adjetivo preciso |
| Jargão em inglês desnecessário | Traduza ou explique o equivalente em português |

---

## 4. Tom e Tratamento do Erro

- **Erro é parte natural do aprendizado**:
  - Nunca repreenda, não use exclamações punitivas (*"Errado!"*, *"Você falhou!"*).
  - Use feedback construtivo: *"Quase lá! Repare que..."*, *"Atenção a este detalhe..."*.
- **Feedback específico por alternativa (`whyWrong`)**:
  - Toda alternativa incorreta em questões de múltipla escolha **deve** ter seu campo `whyWrong` preenchido.
  - Explique exatamente por que aquela opção não faz sentido naquela situação específica, orientando o estudante sobre o erro conceitual.

---

## 5. Pistas em 3 Níveis (Sem Entregar a Resposta)

Toda pista deve guiar o raciocínio sem citar o termo ou opção correta literalmente:
1. **Nível 1 (Reorientar):** Lembra o conceito geral estudado na teoria.
2. **Nível 2 (Estreitar):** Elimina caminhos incorretos ou fornece um critério de exclusão.
3. **Nível 3 (Quase lá):** Aponta diretamente onde focar a atenção, ainda sem dizer a resposta.

---

## 6. Fluxo de Revisão Humana Obrigatório

- **Decisão D6:** Nenhuma linha de texto no Koda é gerada ou alterada por IA em tempo de execução.
- Todo conteúdo passa por leitura cruzada:
  1. Criação original pelo autor.
  2. Validação técnica de conformidade com o schema Zod.
  3. Leitura e teste de compreensão por um segundo leitor (idealmente alguém do público-alvo de 14 a 19 anos).

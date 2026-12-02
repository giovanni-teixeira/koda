/**
 * SNIPPETS INICIAIS & ONBOARDING DA KODA IDE
 * Evita a síndrome da tela em branco fornecendo modelos didáticos prontos para Python e JavaScript.
 */

export interface IdeSnippet {
  id: string;
  title: string;
  badge: string;
  badgeBg: string;
  badgeColor: string;
  description: string;
  pythonCode: string;
  jsCode: string;
}

export const IDE_ONBOARDING_SNIPPETS: IdeSnippet[] = [
  {
    id: 'hello',
    title: 'Olá Mundo',
    badge: 'Básico',
    badgeBg: '#E9F8EF',
    badgeColor: '#07865E',
    description: 'Imprima mensagens e use variáveis.',
    pythonCode: `# 1. Olá Mundo em Python\nnome = "Dev Koda"\nprint("Olá, " + nome + "! Bem-vindo à Koda IDE.")\nprint("Seu ambiente de testes está pronto!")\n`,
    jsCode: `// 1. Olá Mundo em JavaScript\nconst nome = "Dev Koda";\nconsole.log("Olá, " + nome + "! Bem-vindo à Koda IDE.");\nconsole.log("Seu ambiente de testes está pronto!");\n`,
  },
  {
    id: 'calc',
    title: 'Calculadora',
    badge: 'Matemática',
    badgeBg: '#E0F2FE',
    badgeColor: '#0284C7',
    description: 'Calcule valores, descontos e total.',
    pythonCode: `# 2. Operações Matemáticas em Python\npreco = 50\ndesconto = 10\ntotal = preco - desconto\nprint("Preço original: R$", preco)\nprint("Desconto aplicado: R$", desconto)\nprint("Valor final a pagar: R$", total)\n`,
    jsCode: `// 2. Operações Matemáticas em JavaScript\nlet preco = 50;\nlet desconto = 10;\nlet total = preco - desconto;\nconsole.log("Preço original: R$ " + preco);\nconsole.log("Desconto aplicado: R$ " + desconto);\nconsole.log("Valor final a pagar: R$ " + total);\n`,
  },
  {
    id: 'decision',
    title: 'Decisão (If/Else)',
    badge: 'Lógica',
    badgeBg: '#FFF4E4',
    badgeColor: '#D97724',
    description: 'Tome decisões com base no nível de bateria.',
    pythonCode: `# 3. Tomada de Decisão em Python\nbateria = 85\nprint("Verificando carga do aparelho...")\nif bateria > 20:\n    print("Bateria em", bateria, "%: Pronto para programar!")\nelse:\n    print("Bateria baixa! Conecte ao carregador.")\n`,
    jsCode: `// 3. Tomada de Decisão em JavaScript\nlet bateria = 85;\nconsole.log("Verificando carga do aparelho...");\nif (bateria > 20) {\n  console.log("Bateria em " + bateria + "%: Pronto para programar!");\n} else {\n  console.log("Bateria baixa! Conecte ao carregador.");\n}\n`,
  },
  {
    id: 'loop',
    title: 'Contador (Loop)',
    badge: 'Repetição',
    badgeBg: '#F3E8FF',
    badgeColor: '#7E22CE',
    description: 'Repita instruções com um laço de repetição.',
    pythonCode: `# 4. Laço de Repetição em Python\nprint("Iniciando contagem de missões:")\nfor i in range(1, 4):\n    print("Missão", i, "concluída com sucesso!")\nprint("Parabéns, você finalizou a rodada!")\n`,
    jsCode: `// 4. Laço de Repetição em JavaScript\nconsole.log("Iniciando contagem de missões:");\nfor (let i = 1; i <= 3; i++) {\n  console.log("Missão " + i + " concluída com sucesso!");\n}\nconsole.log("Parabéns, você finalizou a rodada!");\n`,
  },
  {
    id: 'calc-interactive',
    title: 'Calc. Interativa',
    badge: 'Entrada',
    badgeBg: '#FEF3C7',
    badgeColor: '#B45309',
    description: 'Leia números do teclado e faça cálculos.',
    pythonCode: `# 5. Calculadora Interativa com input()\nn1 = float(input("Digite o 1º número: "))\nn2 = float(input("Digite o 2º número: "))\nprint("Soma:", n1 + n2)\nprint("Multiplicação:", n1 * n2)\n`,
    jsCode: `// 5. Calculadora Interativa com prompt()\nconst n1 = Number(prompt("Digite o 1º número:"));\nconst n2 = Number(prompt("Digite o 2º número:"));\nconsole.log("Soma:", n1 + n2);\nconsole.log("Multiplicação:", n1 * n2);\n`,
  },
];

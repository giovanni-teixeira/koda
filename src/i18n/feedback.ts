/**
 * Pool de Mensagens Didáticas de Feedback (Sprint 3 §4.2)
 * Mensagens variadas de reforço positivo e orientação construtiva em erros,
 * evitando repetições consecutivas.
 */

export const CORRECT_FEEDBACK_POOL = [
  'Excelente! Você pegou o conceito de primeira.',
  'Mandou bem demais! Raciocínio afiado.',
  'Isso aí! Resposta certinha.',
  'Muito bem! Você está avançando rápido.',
  'Show de bola! Cada acerto consolida seu aprendizado.',
  'Perfeito! Compreensão impecável.',
  'Boa! Mais um passo firme na sua trilha.',
  'Na mosca! É exatamente assim que funciona.',
];

export const INCORRECT_FEEDBACK_POOL = [
  'Quase lá! Não desanime, o erro faz parte de aprender.',
  'Ops, não foi dessa vez. Dê uma olhada na dica e tente de novo!',
  'Passou perto! Revise com atenção o que foi pedido.',
  'Calma, errar é normal quando estamos aprendendo algo novo.',
  'Não se preocupe! Leia a explicação com calma e tente outra vez.',
  'Quase! Observe os detalhes e faça mais uma tentativa.',
];

let lastCorrectIndex = -1;
let lastIncorrectIndex = -1;

/**
 * Retorna uma frase de reforço positivo variada sem repetir a anterior consecutivamente.
 */
export function getRandomCorrectMessage(): string {
  let idx: number;
  do {
    idx = Math.floor(Math.random() * CORRECT_FEEDBACK_POOL.length);
  } while (idx === lastCorrectIndex && CORRECT_FEEDBACK_POOL.length > 1);

  lastCorrectIndex = idx;
  return CORRECT_FEEDBACK_POOL[idx];
}

/**
 * Retorna uma frase acolhedora de erro variada sem repetir a anterior consecutivamente.
 */
export function getRandomIncorrectMessage(): string {
  let idx: number;
  do {
    idx = Math.floor(Math.random() * INCORRECT_FEEDBACK_POOL.length);
  } while (idx === lastIncorrectIndex && INCORRECT_FEEDBACK_POOL.length > 1);

  lastIncorrectIndex = idx;
  return INCORRECT_FEEDBACK_POOL[idx];
}

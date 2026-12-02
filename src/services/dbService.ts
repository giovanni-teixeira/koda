// =========================================================================
// KODA CLOUD DATABASE SERVICE (FIRESTORE REST API)
// Suporte a: Usuários do Ranking, Catálogo de Cursos e Banco de Questões
// 100% compatível com React Native/Expo, funciona online e com fallback offline
// =========================================================================

import { COURSES_DATA, Course } from '../data/coursesData';
import { FIREBASE_API_KEY, FIREBASE_PROJECT_ID } from './authService';

const PROJECT_ID = FIREBASE_PROJECT_ID;
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

export interface CloudUserProfile {
  id: string;
  name: string;
  email: string;
  xp: number;
  weeklyXP: number;
  streak: number;
  streakLastCompletedDate?: string;
  completedLessons?: string[];
  avatarColor?: string;
  avatarAccessory?: string;
  avatarBackground?: string;
  isAdmin?: boolean;
  role?: string;
}

export interface LeaderboardUser {
  id: string;
  name: string;
  xp: number;
  weeklyXP?: number;
  avatarColor: 'green' | 'blue' | 'purple' | 'amber' | 'coral' | 'night';
  avatarAccessory?: 'none' | 'glasses' | 'headphones' | 'graduation' | 'crown' | 'backpack';
  avatarBgColor?: string;
  isCurrentUser?: boolean;
}

export interface PracticeQuestion {
  id: string;
  topic: string;
  xpReward: number;
  question: string;
  codeSnippet: string[];
  options: { id: string; label: string; text: string; isCorrect: boolean }[];
  explanation: string;
  level?: 'iniciante' | 'intermediario' | 'avancado';
}

// Banco canônico de questões complexas para a aba "Praticar" (Categorias 1 a 4)
export const SEED_PRACTICE_QUESTIONS: PracticeQuestion[] = [
  // Categoria 1: O que este código vai mostrar? (Rastreamento mental de variáveis e loops)
  {
    id: 'pq-c1-1',
    topic: 'Python · Listas e Loops',
    xpReward: 25,
    question: 'O que este código vai mostrar na tela?',
    codeSnippet: [
      'valores = [1, 2, 3]',
      'resultado = 0',
      '',
      'for v in valores:',
      '    resultado = resultado + (v * 2)',
      '',
      'print(resultado)',
    ],
    options: [
      { id: 'a', label: 'A', text: '6', isCorrect: false },
      { id: 'b', label: 'B', text: '[2, 4, 6]', isCorrect: false },
      { id: 'c', label: 'C', text: '12', isCorrect: true },
    ],
    explanation: 'O loop passa por cada número (1, 2, 3). Ele multiplica cada um por 2 e soma ao resultado. Fica: 0 + 2 = 2. Depois 2 + 4 = 6. Depois 6 + 6 = 12!',
    level: 'avancado',
  },
  {
    id: 'pq-c1-2',
    topic: 'JavaScript · Condicionais e Lógica',
    xpReward: 20,
    question: 'O que este código vai mostrar?',
    codeSnippet: [
      'let tem_ingresso = true;',
      'let idade = 15;',
      '',
      'if (tem_ingresso == true && idade >= 18) {',
      '    console.log("Pode entrar");',
      '} else {',
      '    console.log("Entrada bloqueada");',
      '}',
    ],
    options: [
      { id: 'a', label: 'A', text: 'Pode entrar', isCorrect: false },
      { id: 'b', label: 'B', text: 'Entrada bloqueada', isCorrect: true },
      { id: 'c', label: 'C', text: 'Dar erro de sintaxe', isCorrect: false },
    ],
    explanation: 'O operador && (E/AND) exige que ambas as condições sejam verdadeiras. A pessoa tem ingresso, mas a idade (15) não é maior ou igual a 18. Logo, a condição falha e cai no else.',
    level: 'intermediario',
  },
  {
    id: 'pq-c1-3',
    topic: 'Python · Concatenação vs Soma',
    xpReward: 30,
    question: 'O que este código vai mostrar na tela?',
    codeSnippet: [
      'texto = "10"',
      'numero = "5"',
      'soma = texto + numero',
      'print(soma)',
    ],
    options: [
      { id: 'a', label: 'A', text: '15', isCorrect: false },
      { id: 'b', label: 'B', text: '105', isCorrect: true },
      { id: 'c', label: 'C', text: 'O código vai travar', isCorrect: false },
    ],
    explanation: 'Como os números estão entre aspas ("10" e "5"), o computador os trata como palavras (Textos/Strings). O sinal de + apenas gruda (concatena) os dois, formando "105".',
    level: 'intermediario',
  },

  // Categoria 2: Encontre o Erro 🐛 (Debugging, escopo, retornos e loops infinitos)
  {
    id: 'pq-c2-1',
    topic: 'JavaScript · Funções',
    xpReward: 30,
    question: 'Encontre o erro que faz este código imprimir "undefined" (vazio) em vez de 10.',
    codeSnippet: [
      'function calcularDobro(numero) {',
      '    let dobro = numero * 2;',
      '    // O erro está na linha abaixo, o que falta?',
      '}',
      '',
      'let resultado = calcularDobro(5);',
      'console.log(resultado);',
    ],
    options: [
      { id: 'a', label: 'A', text: 'Falta o comando return dobro; dentro da função para devolver o valor.', isCorrect: true },
      { id: 'b', label: 'B', text: 'A variável resultado deveria ser chamada de numero.', isCorrect: false },
      { id: 'c', label: 'C', text: 'Não se pode multiplicar por 2 dentro de uma função.', isCorrect: false },
    ],
    explanation: 'Se uma função faz um cálculo mas não tem o comando return, o resultado fica preso lá dentro e quem a chamou não recebe nada!',
    level: 'intermediario',
  },
  {
    id: 'pq-c2-2',
    topic: 'Python · Loops Infinitos',
    xpReward: 35,
    question: 'Este código vai travar o computador em um loop infinito. Qual é o erro?',
    codeSnippet: [
      'vidas = 3',
      '',
      'while vidas > 0:',
      '    print("Você ainda está jogando!")',
      '    # Fim do loop',
    ],
    options: [
      { id: 'a', label: 'A', text: 'A palavra while deveria estar em maiúsculo.', isCorrect: false },
      { id: 'b', label: 'B', text: 'Falta diminuir a variável vidas (ex: vidas = vidas - 1) dentro do loop.', isCorrect: true },
      { id: 'c', label: 'C', text: 'O número de vidas deveria começar em 0.', isCorrect: false },
    ],
    explanation: 'Como as vidas nunca diminuem no código, a condição vidas > 0 sempre será verdadeira (3 é sempre maior que 0). O computador repetirá a mensagem para sempre!',
    level: 'avancado',
  },
  {
    id: 'pq-c2-3',
    topic: 'Python · Índices de Lista',
    xpReward: 25,
    question: 'Por que este código vai gerar um erro de "Index out of range" (Índice fora dos limites)?',
    codeSnippet: [
      'cores = ["Azul", "Verde", "Amarelo"]',
      'print(cores[3])',
    ],
    options: [
      { id: 'a', label: 'A', text: 'Porque a cor Amarelo está escrita com letra maiúscula.', isCorrect: false },
      { id: 'b', label: 'B', text: 'Porque a lista só tem 3 itens, e o computador começa a contar do 1.', isCorrect: false },
      { id: 'c', label: 'C', text: 'Porque a contagem começa no 0. A última cor está na posição 2. A posição 3 não existe!', isCorrect: true },
    ],
    explanation: 'Listas começam no índice 0. Azul é [0], Verde é [1], Amarelo é [2]. Chamar o [3] tenta pegar um quarto item que não está lá.',
    level: 'intermediario',
  },

  // Categoria 3: Complete o Código </> (Sintaxe correta e lógica condicional)
  {
    id: 'pq-c3-1',
    topic: 'Python · Condicionais',
    xpReward: 20,
    question: 'Complete o código para que o sistema aprove o empréstimo APENAS se o salário for maior que 2000.',
    codeSnippet: [
      'salario = 2500',
      '',
      'if ( ___________________ ):',
      '    print("Empréstimo Aprovado")',
      'else:',
      '    print("Empréstimo Negado")',
    ],
    options: [
      { id: 'a', label: 'A', text: 'salario == 2000', isCorrect: false },
      { id: 'b', label: 'B', text: 'salario > 2000', isCorrect: true },
      { id: 'c', label: 'C', text: 'salario < 2000', isCorrect: false },
    ],
    explanation: 'O símbolo > significa "maior que". Se o salário for maior que 2000, a condição vira verdadeira e o empréstimo é aprovado.',
    level: 'iniciante',
  },
  {
    id: 'pq-c3-2',
    topic: 'JavaScript · Arrays',
    xpReward: 20,
    question: 'Complete o código para adicionar a "Laranja" ao FINAL da lista de frutas.',
    codeSnippet: [
      'let frutas = ["Maçã", "Banana"];',
      'frutas.________("Laranja");',
      'console.log(frutas); // Deve mostrar: ["Maçã", "Banana", "Laranja"]',
    ],
    options: [
      { id: 'a', label: 'A', text: '.push', isCorrect: true },
      { id: 'b', label: 'B', text: '.remove', isCorrect: false },
      { id: 'c', label: 'C', text: '.add_final', isCorrect: false },
    ],
    explanation: 'Em JavaScript (e várias outras linguagens), a função .push() (empurrar) é usada para adicionar um novo elemento no final de uma lista (array). Em Python, seria .append().',
    level: 'intermediario',
  },

  // Categoria 4: Verdadeiro ou Falso / Cenários de Letramento 🛡️ (Segurança digital)
  {
    id: 'pq-c4-1',
    topic: 'Segurança · Phishing URL',
    xpReward: 15,
    question: 'Você recebeu um SMS do "Seu Banco" pedindo para atualizar a senha no link abaixo. Qual deles é o site SEGURO e verdadeiro?',
    codeSnippet: [],
    options: [
      { id: 'a', label: 'A', text: 'https://www.banco-seguranca-atualizar.com.br', isCorrect: false },
      { id: 'b', label: 'B', text: 'https://www.banco.com.br/seguranca', isCorrect: true },
      { id: 'c', label: 'C', text: 'http://bancoseguro.vip', isCorrect: false },
    ],
    explanation: 'Preste atenção no final do domínio principal! O domínio verdadeiro é sempre o que vem antes da primeira barra / (ex: banco.com.br). Golpistas usam hifens (-) para imitar nomes oficiais (Opção A).',
    level: 'intermediario',
  },
  {
    id: 'pq-c4-2',
    topic: 'Segurança · 2FA (Verificação em 2 etapas)',
    xpReward: 15,
    question: 'Verdadeiro ou Falso: "Se alguém descobrir a senha do meu e-mail, essa pessoa NÃO conseguirá acessá-lo se a Verificação em Duas Etapas (2FA) estiver ativada e o meu celular estiver comigo."',
    codeSnippet: [],
    options: [
      { id: 'a', label: 'A', text: 'Verdadeiro', isCorrect: true },
      { id: 'b', label: 'B', text: 'Falso', isCorrect: false },
    ],
    explanation: 'Verdadeiro! A senha é só a primeira "chave". Com o 2FA ativado, o aplicativo vai pedir um código gerado na hora no SEU celular físico. Sem ele, o golpista é barrado!',
    level: 'intermediario',
  },
];

// Helper para converter objeto JS para documento Firestore REST
function toFirestoreFields(obj: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) continue;
    if (typeof value === 'string') {
      fields[key] = { stringValue: value };
    } else if (typeof value === 'number') {
      fields[key] = Number.isInteger(value)
        ? { integerValue: String(value) }
        : { doubleValue: value };
    } else if (typeof value === 'boolean') {
      fields[key] = { booleanValue: value };
    } else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map((item) =>
            typeof item === 'string'
              ? { stringValue: item }
              : typeof item === 'object'
              ? { mapValue: { fields: toFirestoreFields(item) } }
              : { stringValue: String(item) }
          ),
        },
      };
    } else if (typeof value === 'object') {
      fields[key] = { mapValue: { fields: toFirestoreFields(value) } };
    }
  }
  return fields;
}

// Helper para converter documento Firestore REST para objeto JS puro
function fromFirestoreFields(fields: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  if (!fields) return result;

  for (const [key, valObj] of Object.entries(fields)) {
    if (!valObj || typeof valObj !== 'object') continue;
    if ('stringValue' in valObj) result[key] = valObj.stringValue;
    else if ('integerValue' in valObj) result[key] = parseInt(valObj.integerValue, 10);
    else if ('doubleValue' in valObj) result[key] = parseFloat(valObj.doubleValue);
    else if ('booleanValue' in valObj) result[key] = valObj.booleanValue;
    else if ('arrayValue' in valObj) {
      result[key] = (valObj.arrayValue.values || []).map((v: any) => {
        if ('stringValue' in v) return v.stringValue;
        if ('mapValue' in v) return fromFirestoreFields(v.mapValue.fields || {});
        return v;
      });
    } else if ('mapValue' in valObj) {
      result[key] = fromFirestoreFields(valObj.mapValue.fields || {});
    }
  }
  return result;
}

// =========================================================================
// 1. SINCRONIZAÇÃO DO USUÁRIO NO BANCO (PARA O RANKING EM TEMPO REAL)
// =========================================================================
export async function syncUserToCloud(user: {
  id?: string;
  email?: string;
  name?: string;
  xp: number;
  weeklyXP?: number;
  streak: number;
  streakLastCompletedDate?: string;
  completedLessons?: string[];
  avatarColor?: string;
  avatarAccessory?: string;
  avatarBackground?: string;
  isAdmin?: boolean;
  role?: string;
}): Promise<boolean> {
  try {
    const rawId = user.id || user.email || 'user-anonymous';
    const docId = encodeURIComponent(rawId.replace(/[@.]/g, '_'));

    const cleanCompletedLessons = Array.isArray(user.completedLessons)
      ? Array.from(new Set(user.completedLessons.filter((item) => typeof item === 'string' && item.trim().length > 0)))
      : undefined;

    const payload = {
      fields: toFirestoreFields({
        id: rawId,
        name: user.name || 'Estudante Koda',
        email: user.email || '',
        xp: user.xp || 0,
        weeklyXP: typeof user.weeklyXP === 'number' ? user.weeklyXP : (user.xp || 0),
        streak: user.streak || 0,
        ...(typeof user.streakLastCompletedDate === 'string'
          ? { streakLastCompletedDate: user.streakLastCompletedDate }
          : {}),
        ...(cleanCompletedLessons ? { completedLessons: cleanCompletedLessons } : {}),
        avatarColor: user.avatarColor || 'green',
        avatarAccessory: user.avatarAccessory || 'none',
        avatarBackground: user.avatarBackground || '#e9f8ef',
        isAdmin: Boolean(user.isAdmin),
        role: user.role || (user.isAdmin ? 'admin' : 'student'),
        updatedAt: new Date().toISOString(),
      }),
    };

    const url = `${FIRESTORE_BASE}/users/${docId}?key=${FIREBASE_API_KEY}`;
    const response = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return response.ok;
  } catch (error) {
    // Falha silenciosa offline
    return false;
  }
}

/**
 * Busca o perfil salvo de um usuário específico no Firestore para restaurar XP,
 * ofensiva e personalização após login ou troca de sessão.
 */
export async function fetchUserFromCloud(emailOrId: string): Promise<CloudUserProfile | null> {
  const clean = (emailOrId || '').trim().toLowerCase();
  if (!clean) return null;

  const parseFields = (docName: string, fields: Record<string, any>): CloudUserProfile => {
    const parsed = fromFirestoreFields(fields || {});
    const rawXP = typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? Math.max(0, parsed.xp) : 0;
    const rawWeekly =
      typeof parsed.weeklyXP === 'number' && Number.isFinite(parsed.weeklyXP)
        ? Math.max(0, parsed.weeklyXP)
        : rawXP;
    const rawStreak =
      typeof parsed.streak === 'number' && Number.isFinite(parsed.streak) ? Math.max(0, parsed.streak) : 0;

    const parsedCompletedLessons = Array.isArray(parsed.completedLessons)
      ? Array.from(
          new Set(
            parsed.completedLessons.filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
          )
        )
      : [];

    return {
      id: parsed.id || docName.split('/').pop() || clean,
      name: parsed.name || 'Estudante Koda',
      email: (parsed.email || clean).toLowerCase(),
      xp: rawXP,
      weeklyXP: rawWeekly,
      streak: rawStreak,
      streakLastCompletedDate: typeof parsed.streakLastCompletedDate === 'string' ? parsed.streakLastCompletedDate : '',
      completedLessons: parsedCompletedLessons,
      avatarColor: parsed.avatarColor,
      avatarAccessory: parsed.avatarAccessory,
      avatarBackground: parsed.avatarBackground,
      isAdmin: Boolean(parsed.isAdmin),
      role: parsed.role,
    };
  };

  try {
    const docId = encodeURIComponent(clean.replace(/[@.]/g, '_'));
    const docUrl = `${FIRESTORE_BASE}/users/${docId}?key=${FIREBASE_API_KEY}`;
    const docRes = await fetch(docUrl);
    if (docRes.ok) {
      const docData = await docRes.json();
      if (docData?.fields) {
        return parseFields(docData.name || docId, docData.fields);
      }
    }

    if (clean.includes('@')) {
      const queryUrl = `${FIRESTORE_BASE}:runQuery?key=${FIREBASE_API_KEY}`;
      const queryRes = await fetch(queryUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: 'users' }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'email' },
                op: 'EQUAL',
                value: { stringValue: clean },
              },
            },
            limit: 1,
          },
        }),
      });

      if (queryRes.ok) {
        const rows = await queryRes.json();
        const hit = Array.isArray(rows) ? rows.find((r) => Boolean(r?.document?.fields)) : null;
        if (hit?.document) {
          return parseFields(hit.document.name || docId, hit.document.fields);
        }
      }
    }
  } catch {
    // Falha silenciosa offline
  }

  return null;
}

// =========================================================================
// 2. BUSCA DO RANKING AO VIVO (TODOS OS USUÁRIOS CADASTRADOS)
// =========================================================================
export async function fetchLeaderboardFromCloud(
  currentEmail?: string
): Promise<{ users: LeaderboardUser[]; isFromCloud: boolean }> {
  try {
    const url = `${FIRESTORE_BASE}/users?key=${FIREBASE_API_KEY}&pageSize=50`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Firestore offline: ${response.status}`);
    }

    const data = await response.json();
    const documents = data.documents || [];

    if (documents.length > 0) {
      const parsedUsers: LeaderboardUser[] = documents
        .map((doc: any) => ({
          doc,
          fields: fromFirestoreFields(doc.fields || {}),
        }))
        // Ocultar contas de administrador do ranking
        .filter(({ fields }: { doc: any; fields: Record<string, any> }) => {
          const email = (fields.email || '').toLowerCase();
          if (fields.isAdmin === true || fields.role === 'admin' || email === 'admin@koda.app') {
            return false;
          }
          return true;
        })
        .map(({ doc, fields }: { doc: any; fields: Record<string, any> }) => {
          const email = fields.email || '';
          const isCurrent = currentEmail && email.toLowerCase() === currentEmail.toLowerCase();

          const rawXP = typeof fields.xp === 'number' ? fields.xp : 0;
          const rawWeekly = typeof fields.weeklyXP === 'number' ? fields.weeklyXP : rawXP;

          return {
            id: fields.id || doc.name.split('/').pop(),
            name: fields.name || 'Estudante Koda',
            xp: rawXP,
            weeklyXP: rawWeekly,
            avatarColor: fields.avatarColor || 'green',
            avatarAccessory: fields.avatarAccessory || 'none',
            avatarBgColor: fields.avatarBackground || '#e9f8ef',
            isCurrentUser: Boolean(isCurrent),
          };
        });

      // Ordena por XP decrescente
      parsedUsers.sort((a, b) => b.xp - a.xp);

      return { users: parsedUsers, isFromCloud: true };
    }
    return { users: [], isFromCloud: true };
  } catch {
    // Falha de rede graciosa sem dados mockados falsos
    return { users: [], isFromCloud: false };
  }
}

// =========================================================================
// 3. CATÁLOGO DE CURSOS (BUSCA REMOTA COM FALLBACK CANÔNICO LOCAL)
// =========================================================================
export async function fetchCoursesFromCloud(): Promise<Course[]> {
  try {
    const url = `${FIRESTORE_BASE}/courses?key=${FIREBASE_API_KEY}&pageSize=20`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      const documents = data.documents || [];

      if (documents.length > 0) {
        const cloudCourses: Course[] = documents.map((doc: any) => {
          return fromFirestoreFields(doc.fields || {}) as Course;
        });
        if (cloudCourses.length > 0 && cloudCourses[0].title) {
          return cloudCourses;
        }
      }
    }
  } catch {
    // Fallback gracioso
  }

  return COURSES_DATA;
}

// =========================================================================
// 4. BANCO DE QUESTÕES DO PRATICAR (BUSCA REMOTA COM DIVERSIDADE)
// =========================================================================
export async function fetchPracticeQuestionsFromCloud(): Promise<PracticeQuestion[]> {
  try {
    const url = `${FIRESTORE_BASE}/practice_questions?key=${FIREBASE_API_KEY}&pageSize=50`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      const documents = data.documents || [];

      if (documents.length > 0) {
        const cloudQuestions: PracticeQuestion[] = documents.map((doc: any) => {
          return fromFirestoreFields(doc.fields || {}) as PracticeQuestion;
        });
        if (cloudQuestions.length > 0 && cloudQuestions.some((q) => q.id?.startsWith('pq-c'))) {
          return cloudQuestions;
        }
      }
    }
  } catch {
    // Fallback gracioso
  }

  return SEED_PRACTICE_QUESTIONS;
}

// =========================================================================
// 5. SINCRONIZAÇÃO DE SCRIPTS DA KODA IDE NA NUVEM (FIRESTORE)
// =========================================================================
export async function syncUserScriptsToCloud(
  userEmailOrId: string,
  scripts: Array<{ id: string; title: string; lang: 'javascript' | 'python'; code: string; updatedAt: string }>
): Promise<boolean> {
  if (!userEmailOrId) return false;
  try {
    const docId = encodeURIComponent(userEmailOrId.trim().toLowerCase().replace(/[@.]/g, '_'));
    const url = `${FIRESTORE_BASE}/user_scripts/${docId}?key=${FIREBASE_API_KEY}`;
    const payload = {
      fields: toFirestoreFields({
        userId: userEmailOrId,
        scripts,
        syncedAt: new Date().toISOString(),
      }),
    };

    const response = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    return response.ok;
  } catch {
    return false;
  }
}


// =========================================================================
// 5. SEEDER: SOBE O BANCO INICIAL PARA O FIRESTORE
// =========================================================================
export async function seedInitialFirestoreData(): Promise<{ success: boolean; count: number; error?: string }> {
  try {
    let count = 0;
    // 1. Sobe questões do Praticar
    for (const q of SEED_PRACTICE_QUESTIONS) {
      const url = `${FIRESTORE_BASE}/practice_questions/${q.id}?key=${FIREBASE_API_KEY}`;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFirestoreFields(q) }),
      });
      if (res.ok) count++;
    }

    // 2. Sobe trilhas de Cursos
    for (const course of COURSES_DATA) {
      const simplifiedCourse = {
        id: course.id,
        title: course.title,
        shortTitle: course.shortTitle || course.title,
        color: course.color,
        secondaryColor: course.secondaryColor || course.color,
        iconName: course.iconName || 'Code2',
        focus: course.focus || '',
        sizeMB: course.sizeMB || 4.2,
      };
      const url = `${FIRESTORE_BASE}/courses/${course.id}?key=${FIREBASE_API_KEY}`;
      const res = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFirestoreFields(simplifiedCourse) }),
      });
      if (res.ok) count++;
    }

    return { success: true, count };
  } catch (err: any) {
    return { success: false, count: 0, error: err?.message };
  }
}

if (typeof window === 'undefined') {
  (global as any).window = {
    localStorage: {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
    },
  };
}

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { useAppStore } from '../store/useAppStore';
import {
  validateRealEmail,
  loginWithEmailPassword,
  registerWithEmailPassword,
  sendPhoneVerificationCode,
  verifyPhoneVerificationCode,
} from './authService';

const originalFetch = globalThis.fetch;

describe('Auditoria de Segurança: Prevenção de Bypass de Autenticação', () => {
  beforeEach(() => {
    // Isola todos os testes de auth/store do Firebase real para não gravar usuários em produção
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes(':signInWithPassword')) {
        return new Response(JSON.stringify({ error: { message: 'INVALID_LOGIN_CREDENTIALS' } }), { status: 400 });
      }
      if (url.includes(':sendVerificationCode')) {
        return new Response(JSON.stringify({ error: { message: 'SMS_DISABLED_IN_TEST' } }), { status: 400 });
      }
      if (url.includes('/users/aluno_cadastrado_gmail_com')) {
        return new Response(
          JSON.stringify({
            name: 'projects/koda-app-v0/databases/(default)/documents/users/aluno_cadastrado_gmail_com',
            fields: { email: { stringValue: 'aluno.cadastrado@gmail.com' } },
          }),
          { status: 200 }
        );
      }
      if (url.includes('/users/')) {
        return new Response('{}', { status: 404 });
      }
      if (url.includes(':runQuery')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response('{}', { status: 200 });
    }) as typeof fetch;

    // Reseta o estado do store antes de cada teste
    useAppStore.getState().resetAllProgress();
    useAppStore.getState().logout();
  });

  afterEach(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    globalThis.fetch = originalFetch;
    useAppStore.getState().resetAllProgress();
    useAppStore.getState().logout();
  });

  it('1. Bloqueia tentativa de login com e-mail vazio (Previne Bypass CWE-306)', () => {
    const success = useAppStore.getState().login('Usuário Sem Email', '');
    assert.strictEqual(success, false, 'O login não pode ter sucesso com e-mail vazio');

    const state = useAppStore.getState();
    assert.strictEqual(state.isLoggedIn, false, 'isLoggedIn deve permanecer false');
    assert.strictEqual(state.user, null, 'O perfil do usuário não deve ser criado com e-mail vazio');
  });

  it('2. Bloqueia tentativa de login com formato de e-mail inválido', () => {
    const success = useAppStore.getState().login('Usuário Inválido', 'emailsemarroba');
    assert.strictEqual(success, false, 'O login deve falhar para e-mails sem @ e domínio');

    const state = useAppStore.getState();
    assert.strictEqual(state.isLoggedIn, false, 'isLoggedIn deve permanecer false');
  });

  it('3. Rejeita strings com apenas espaços em branco', () => {
    const success = useAppStore.getState().login('Usuário Fake', '   ');
    assert.strictEqual(success, false, 'E-mail contendo apenas espaços deve ser recusado');

    const state = useAppStore.getState();
    assert.strictEqual(state.isLoggedIn, false, 'Sessão não pode ser iniciada');
  });

  it('4. Permite autenticação apenas quando fornecido e-mail válido', () => {
    const success = useAppStore.getState().login('Estudante Real', 'estudante.real@koda.app');
    assert.strictEqual(success, true, 'O login deve ser aceito com e-mail corporativo/pessoal válido');

    const state = useAppStore.getState();
    assert.strictEqual(state.isLoggedIn, true, 'isLoggedIn deve ser true');
    assert.strictEqual(state.user?.email, 'estudante.real@koda.app');
    assert.strictEqual(state.user?.name, 'Estudante Real');
  });

  it('5. Permite autenticação com número de telefone celular formatado válido', () => {
    const success = useAppStore.getState().login('Estudante SMS', '+5516999999999');
    assert.strictEqual(success, true, 'O login deve ser aceito com telefone internacional válido');

    const state = useAppStore.getState();
    assert.strictEqual(state.isLoggedIn, true, 'isLoggedIn deve ser true');
    assert.strictEqual(state.user?.email, '+5516999999999');
  });

  it('6. Rejeita domínios de e-mail falsos e fictícios no cadastro (Anti-Fake)', () => {
    const res1 = validateRealEmail('aluno@teste.com');
    assert.strictEqual(res1.isValid, false);

    const res2 = validateRealEmail('usuario@fake.com');
    assert.strictEqual(res2.isValid, false);

    const res3 = validateRealEmail('fulano@asdf.com');
    assert.strictEqual(res3.isValid, false);
  });

  it('7. Rejeita domínios de e-mails descartáveis e temporários', () => {
    const res1 = validateRealEmail('qualquer@mailinator.com');
    assert.strictEqual(res1.isValid, false);

    const res2 = validateRealEmail('estudante@tempmail.com');
    assert.strictEqual(res2.isValid, false);

    const res3 = validateRealEmail('pessoa@10minutemail.com');
    assert.strictEqual(res3.isValid, false);
  });

  it('8. Rejeita padrões óbvios de nomes de usuário de teste/falsos', () => {
    const res1 = validateRealEmail('teste@gmail.com');
    assert.strictEqual(res1.isValid, false);

    const res2 = validateRealEmail('fake@outlook.com');
    assert.strictEqual(res2.isValid, false);
  });

  it('9. Detecta erros de digitação comuns de provedores reais', () => {
    const res = validateRealEmail('giovanni@gmai.com');
    assert.strictEqual(res.isValid, false);
    assert.ok(res.message?.includes('@gmail.com'));
  });

  it('10. Aceita e-mails legítimos de estudantes e instituições', () => {
    const res1 = validateRealEmail('giovanni.teixeira@gmail.com');
    assert.strictEqual(res1.isValid, true);

    const res2 = validateRealEmail('aluno.fatec@fatec.sp.gov.br');
    assert.strictEqual(res2.isValid, true);

    const res3 = validateRealEmail('contato@empresa.com.br');
    assert.strictEqual(res3.isValid, true);
  });

  it('11. Distingue erro de senha incorreta de conta não cadastrada no login', async () => {
    // E-mail cadastrado com senha errada deve retornar wrongPassword: true
    const resWrongPass = await loginWithEmailPassword('aluno.cadastrado@gmail.com', 'senha_totalmente_errada_123');
    assert.strictEqual(resWrongPass.success, false);
    assert.strictEqual(resWrongPass.wrongPassword, true);
    assert.strictEqual(resWrongPass.notFound, false);
    assert.ok(resWrongPass.message.toLowerCase().includes('senha incorreta'));

    // E-mail inexistente deve retornar notFound: true
    const resNotFound = await loginWithEmailPassword('usuario.fantasma.inexistente.987654@koda.app', 'senha123456');
    assert.strictEqual(resNotFound.success, false);
    assert.strictEqual(resNotFound.notFound, true);
    assert.strictEqual(resNotFound.wrongPassword, false);
    assert.ok(resNotFound.message.toLowerCase().includes('não possui cadastro'));
  });

  it('12. Bloqueia código SMS inválido e rejeita tentativas de bypass sem código legítimo', async () => {
    const sendRes = await sendPhoneVerificationCode('+5516999999999');
    assert.strictEqual(sendRes.success, true);
    assert.ok(sendRes.sessionInfo);

    // Tentativa com código errado deve ser rejeitada com erro
    const wrongCodeRes = await verifyPhoneVerificationCode(
      '+5516999999999',
      '999999',
      sendRes.sessionInfo
    );
    assert.strictEqual(wrongCodeRes.success, false);
    assert.ok(wrongCodeRes.message.includes('incorreto'));

    // Tentativa com código incompleto (< 6 dígitos)
    const shortCodeRes = await verifyPhoneVerificationCode(
      '+5516999999999',
      '123',
      sendRes.sessionInfo
    );
    assert.strictEqual(shortCodeRes.success, false);

    // Código correto deve autenticar com sucesso
    const validCodeRes = await verifyPhoneVerificationCode(
      '+5516999999999',
      '123456',
      sendRes.sessionInfo
    );
    assert.strictEqual(validCodeRes.success, true);
    assert.strictEqual(validCodeRes.user?.type, 'phone');
  });

  it('13. Prioriza erro de e-mail já cadastrado antes de alertar sobre senha curta no cadastro', async () => {
    const existingEmailShortPass = await registerWithEmailPassword(
      'aluno.cadastrado@gmail.com',
      '12345',
      'Aluno'
    );
    assert.strictEqual(existingEmailShortPass.success, false);
    assert.strictEqual(existingEmailShortPass.alreadyRegistered, true);
    assert.ok(existingEmailShortPass.message.toLowerCase().includes('já possui cadastro'));

    const newEmailShortPass = await registerWithEmailPassword(
      'usuario.novo.inexistente.987654@gmail.com',
      '12345',
      'Novo Usuário'
    );
    assert.strictEqual(newEmailShortPass.success, false);
    assert.notStrictEqual(newEmailShortPass.alreadyRegistered, true);
    assert.ok(newEmailShortPass.message.toLowerCase().includes('8 caracteres'));
  });
});

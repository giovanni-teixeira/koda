import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { MascotContextType, resolveMascotPresentation } from './mascotPresentation';

describe('Apresentação do Mascote vs Avatar Customizado', () => {
  it('1. Mascote de modais e sistema nunca herda acessórios do usuário', () => {
    const systemContexts: MascotContextType[] = [
      'default',
      'success',
      'theory',
      'hint',
      'ai_tutor',
      'bug_hunter',
    ];

    for (const ctx of systemContexts) {
      const res = resolveMascotPresentation({
        context: ctx,
        userAccessory: 'headphones',
      });
      assert.equal(res.isAvatar, false);
      assert.equal(res.activeAccessory, 'none');
    }
  });

  it('2. Mesmo se accessory for passado explicitamente no modal de sistema, permanece limpo', () => {
    const res = resolveMascotPresentation({
      context: 'success',
      accessory: 'none',
      userAccessory: 'crown',
    });
    assert.equal(res.isAvatar, false);
    assert.equal(res.activeAccessory, 'none');
  });

  it('3. Avatar de perfil e ranking preserva o acessório personalizado do usuário', () => {
    const avatarByContext = resolveMascotPresentation({
      context: 'avatar',
      userColor: 'coral',
      userAccessory: 'headphones',
    });
    assert.equal(avatarByContext.isAvatar, true);
    assert.equal(avatarByContext.activeAccessory, 'headphones');
    assert.equal(avatarByContext.colorOverride, 'coral');

    const avatarByBackground = resolveMascotPresentation({
      background: 'mint',
      userAccessory: 'glasses',
    });
    assert.equal(avatarByBackground.isAvatar, true);
    assert.equal(avatarByBackground.activeAccessory, 'glasses');
  });

  it('4. Contextos de lição e sistema não herdam cor customizada coral/night do avatar do usuário', () => {
    const theoryMascot = resolveMascotPresentation({
      context: 'theory',
      userColor: 'coral',
      userAccessory: 'crown',
    });
    assert.equal(theoryMascot.isAvatar, false);
    assert.equal(theoryMascot.colorOverride, undefined);
    assert.equal(theoryMascot.activeAccessory, 'none');
  });
});

import { FIREBASE_API_KEY, FIREBASE_PROJECT_ID } from '../src/services/authService';

const PROJECT_ID = FIREBASE_PROJECT_ID;
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

async function purgeCollection(collectionId: string): Promise<number> {
  let totalDeleted = 0;
  const attempted = new Set<string>();

  while (true) {
    const res = await fetch(`${FIRESTORE_BASE}/${collectionId}?pageSize=100&key=${FIREBASE_API_KEY}`);
    if (!res.ok) {
      throw new Error(`Falha ao listar ${collectionId}: HTTP ${res.status}`);
    }

    const data = await res.json();
    const docs: Array<{ name: string }> = Array.isArray(data.documents) ? data.documents : [];
    const remaining = docs.filter((doc) => !attempted.has(doc.name));
    if (remaining.length === 0) break;

    for (const doc of remaining) {
      attempted.add(doc.name);
      const rawDocId = doc.name.split('/').pop() || '';
      const encodedDocPath = `${FIRESTORE_BASE}/${collectionId}/${encodeURIComponent(rawDocId)}`;
      const delRes = await fetch(`${encodedDocPath}?key=${FIREBASE_API_KEY}`, { method: 'DELETE' });
      if (!delRes.ok) {
        throw new Error(`Falha ao excluir ${doc.name}: HTTP ${delRes.status}`);
      }
      totalDeleted++;
      console.log(`Deletado ${doc.name}: ${delRes.status}`);
    }
  }

  return totalDeleted;
}

async function cleanAllUsersCompletely() {
  console.log('Limpando completamente coleções de usuários no Firestore...');

  const deletedUsers = await purgeCollection('users');
  const deletedScripts = await purgeCollection('user_scripts');

  console.log(`Resumo da limpeza: ${deletedUsers} documento(s) excluído(s) de users, ${deletedScripts} de user_scripts.`);
  console.log('Firestore zerado (0 usuários e 0 scripts de usuários).');
}

cleanAllUsersCompletely().catch((err) => {
  console.error(err);
  process.exit(1);
});

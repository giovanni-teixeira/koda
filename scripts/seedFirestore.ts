import { seedInitialFirestoreData, syncUserToCloud } from '../src/services/dbService';

async function main() {
  console.log('Iniciando povoamento do Cloud Firestore...');
  
  // 1. Sobe as questões do Praticar e Catálogo de Cursos
  const seedResult = await seedInitialFirestoreData();
  console.log('Resultado do Seeder:', seedResult);

  // 2. Cria um usuário de exemplo no ranking
  const seedEmail = process.env.SEED_ADMIN_EMAIL ?? 'demo@koda.app';
  const userResult = await syncUserToCloud({
    id: 'koda_demo_admin',
    name: 'Koda Demo',
    email: seedEmail,
    xp: 2500,
    streak: 14,
    avatarColor: 'green',
    avatarAccessory: 'glasses',
    avatarBackground: '#e9f8ef',
  });
  console.log('Sincronização de usuário teste no Ranking:', userResult ? 'OK' : 'FALHA');

  console.log('Povoamento concluído com sucesso!');
}

main().catch(console.error);

const { exec } = require('child_process');
const path = require('path');

// Liste des tests à exécuter dans l'ordre
const tests = [
  '1-portefeuille.js',
  '2-pret.js',
  '3-credit.js',
  '4-remboursement.js',
  '5-calculs.js',
  '6-retards.js',
  '7-notifications.js'
];

// Fonction pour exécuter un test
function runTest(testFile) {
  return new Promise((resolve, reject) => {
    const testPath = path.join(__dirname, testFile);
    console.log(`\n\n========== EXÉCUTION DE ${testFile} ==========\n`);
    
    const child = exec(`node "${testPath}"`, (error, stdout, stderr) => {
      if (error) {
        console.error(`❌ Erreur lors de l'exécution de ${testFile}:`, error);
        reject(error);
        return;
      }
      
      if (stderr) {
        console.error(`⚠️ Avertissements pour ${testFile}:`, stderr);
      }
      
      console.log(stdout);
      resolve();
    });
    
    child.stdout.pipe(process.stdout);
    child.stderr.pipe(process.stderr);
  });
}

// Exécuter tous les tests en séquence
async function runAllTests() {
  console.log('🚀 Démarrage des tests...\n');
  
  for (const test of tests) {
    try {
      await runTest(test);
    } catch (error) {
      console.error(`❌ Le test ${test} a échoué`);
    }
  }
  
  console.log('\n✅ Tous les tests ont été exécutés');
}

runAllTests();
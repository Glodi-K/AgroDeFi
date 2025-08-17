import React from 'react';

interface Demande {
  id: number;
  nomDemandeur: string;
  montant: number;
  duree: number;
  status: 'En attente' | 'Validé' | 'Rejeté';
}

const mockDemandes: Demande[] = [
  { id: 1, nomDemandeur: 'Jean Dupont', montant: 100000, duree: 12, status: 'En attente' },
  { id: 2, nomDemandeur: 'Marie Curie', montant: 150000, duree: 24, status: 'Validé' },
  { id: 3, nomDemandeur: 'Paul Martin', montant: 50000, duree: 6, status: 'Rejeté' },
];

const statusColors = {
  'En attente': 'bg-yellow-200 text-yellow-800',
  'Validé': 'bg-green-200 text-green-800',
  'Rejeté': 'bg-red-200 text-red-800',
};

const DemandesStatus: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-green-700">État des demandes</h2>
      <table className="min-w-full table-auto border-collapse border border-gray-300">
        <thead>
          <tr className="bg-green-100">
            <th className="border border-gray-300 px-4 py-2 text-left">Nom du demandeur</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Montant (FCFA)</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Durée (mois)</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Statut</th>
          </tr>
        </thead>
        <tbody>
          {mockDemandes.map((demande) => (
            <tr key={demande.id} className="hover:bg-green-50">
              <td className="border border-gray-300 px-4 py-2">{demande.nomDemandeur}</td>
              <td className="border border-gray-300 px-4 py-2">{demande.montant.toLocaleString()}</td>
              <td className="border border-gray-300 px-4 py-2">{demande.duree}</td>
              <td className="border border-gray-300 px-4 py-2">
                <span className={`px-3 py-1 rounded-full font-semibold ${statusColors[demande.status]}`}>
                  {demande.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DemandesStatus;

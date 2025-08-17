// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GestionPret {
    struct Pret {
        uint id;
        address preteur;
        address emprunteur;
        uint montant;
        uint tauxInteret;
        uint duree;
        uint montantRembourse;
        uint dateCreation;
        uint dateEcheance;
        bool actif;
        bool rembourse;
    }

    // Adresses fixes
    address constant ENTREPRISE = 0x43030d4247049B68f6efD723730936B59F898781;
    address constant CLIENT = 0xBc2B5b2e60cC49e11A2CF96DD4b041C8e50cd7bB;
    address constant PRETEUR = 0xe947e06568967BC30B32C2003645Ece0D0C189dd;

    mapping(uint => Pret) public prets;
    uint public prochainId = 1;

    event PretAccorde(uint indexed id, address indexed preteur, address indexed emprunteur, uint montant);
    event RemboursementRecu(uint indexed id, uint montant);

    modifier uniquementPreteur() {
        require(msg.sender == PRETEUR, "Non autorise: Preteur requis");
        _;
    }

    modifier uniquementClient() {
        require(msg.sender == CLIENT, "Non autorise: Client requis");
        _;
    }

    function accorderPret(uint tauxInteret, uint duree) external payable uniquementPreteur {
        require(msg.value > 0, "Montant invalide");
        require(duree > 0 && duree <= 60, "Duree invalide");
        require(tauxInteret > 0 && tauxInteret <= 25, "Taux invalide");

        prets[prochainId] = Pret({
            id: prochainId,
            preteur: msg.sender,
            emprunteur: CLIENT,
            montant: msg.value,
            tauxInteret: tauxInteret,
            duree: duree,
            montantRembourse: 0,
            dateCreation: block.timestamp,
            dateEcheance: block.timestamp + (duree * 30 days),
            actif: true,
            rembourse: false
        });

        // Transférer directement au client
        payable(CLIENT).transfer(msg.value);
        
        emit PretAccorde(prochainId, msg.sender, CLIENT, msg.value);
        prochainId++;
    }

    function rembourser(uint id) external payable uniquementClient {
        Pret storage pret = prets[id];
        require(pret.actif, "Pret inactif");
        require(!pret.rembourse, "Deja rembourse");
        require(msg.value > 0, "Montant invalide");

        pret.montantRembourse += msg.value;
        
        // Calculer le montant total à rembourser (capital + intérêts)
        uint montantTotal = pret.montant + ((pret.montant * pret.tauxInteret * pret.duree) / 1200);
        
        if (pret.montantRembourse >= montantTotal) {
            pret.rembourse = true;
            pret.actif = false;
        }

        // Transférer au prêteur
        payable(pret.preteur).transfer(msg.value);
        
        emit RemboursementRecu(id, msg.value);
    }

    function getPret(uint id) external view returns (Pret memory) {
        return prets[id];
    }

    function getMesPrets() external view returns (Pret[] memory) {
        uint count = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (prets[i].preteur == msg.sender || prets[i].emprunteur == msg.sender) {
                count++;
            }
        }
        
        Pret[] memory result = new Pret[](count);
        uint index = 0;
        for (uint i = 1; i < prochainId; i++) {
            if (prets[i].preteur == msg.sender || prets[i].emprunteur == msg.sender) {
                result[index] = prets[i];
                index++;
            }
        }
        return result;
    }

    function calculerMontantTotal(uint id) external view returns (uint) {
        Pret memory pret = prets[id];
        return pret.montant + ((pret.montant * pret.tauxInteret * pret.duree) / 1200);
    }
}
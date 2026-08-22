import { AppSpaceId, SpaceHelpContent, TermsSection } from '@/types/help';

/**
 * 📚 CONTENUS D'AIDE CONTEXTUELLE PAR ESPACE DE L'APPLICATION
 * Structuré pour un affichage discret en 3 onglets (Mode d'Emploi, Bonnes Pratiques, Charte de Respect)
 */
export const SPACE_HELP_CONFIG: Record<AppSpaceId, SpaceHelpContent> = {
  // -------------------------------------------------------------
  // 1. ESPACE CLIENT / MARKETPLACE
  // -------------------------------------------------------------
  market: {
    spaceId: 'market',
    title: 'Guide d’Achat Streetwear & Découverte',
    subtitle: 'Naviguez, commandez en groupe et certifiez vos pièces authentiques.',
    roleBadge: 'Acheteur / Client',
    iconName: 'ShoppingBag',
    steps: [
      {
        stepNumber: 1,
        title: 'Exploration & Filtres IA',
        description: 'Utilisez les filtres de morphologie et de météo KATH pour trouver les coupes idéales (Oversize, Relaxed, Slim).',
        badge: 'IA KATH',
        tip: 'Le badge "Puce NFC Incluse" garantit l’authenticité immuable de la pièce.',
      },
      {
        stepNumber: 2,
        title: 'Achat Groupé & Réductions Dégressives',
        description: 'Partagez le code de votre panier collectif (ex: NKX-XXXXX) à vos amis. Plus vous êtes nombreux, plus la remise augmente (-5% à -15%).',
        badge: 'Jusqu’à -15%',
      },
      {
        stepNumber: 3,
        title: 'Paiement & Séquestre Sécurisé',
        description: 'Réglez via Wave, Orange Money ou Carte. Les fonds restent sous séquestre jusqu’à la validation de votre livraison.',
        badge: 'Anti-Fraude',
      },
      {
        stepNumber: 4,
        title: 'Réception & Validation du Titre NFC',
        description: 'À l’arrivée du coursier, scannez votre code QR de livraison et enregistrez la puce NTAG213 dans votre dressing digital.',
        badge: 'Passeport SHA-256',
      },
    ],
    bestPractices: [
      {
        id: 'bp-m-1',
        title: 'Précisez vos repères de livraison',
        description: 'Renseignez un repère visuel (ex: pharmacie, station) pour accélérer l’arrivée du livreur.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-m-2',
        title: 'Restez joignable lors de l’approche du livreur',
        description: 'Gardez votre téléphone à proximité lorsque le statut passe à "En cours de livraison".',
        impact: 'Important',
      },
      {
        id: 'bp-m-3',
        title: 'Vérifiez le sceau d’emballage',
        description: 'Assurez-vous que le scellé de la boîte ou de la housse est intact avant de communiquer votre code de confirmation.',
        impact: 'Recommandé',
      },
    ],
    conductRules: [
      {
        id: 'cr-m-1',
        category: 'Respect & Courtoisie',
        rule: 'Respect strict et courtoisie absolue envers les livreurs et vendeurs. Zéro tolérance pour tout comportement agressif ou insultant.',
        enforcement: 'Sanction immédiate par la Sentinelle Système.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-m-2',
        category: 'Litiges & Signalements',
        rule: 'Toute réclamation ou demande de remboursement doit être étayée par des éléments tangibles (photo du défaut, refus de signature).',
        enforcement: 'Arbitrage par l’administrateur et l’IA Master sous 24h.',
        sanctionLevel: 'Avertissement',
      },
      {
        id: 'cr-m-3',
        category: 'Sécurité & Ponctualité',
        rule: 'Les fausses commandes ou refus injustifiés répétés après déplacement du livreur sont formellement prohibés.',
        enforcement: 'Frais de déplacement prélevés sur le wallet de l’utilisateur.',
        sanctionLevel: 'Suspension Temporaire',
      },
    ],
    quickFaq: [
      {
        question: 'Comment fonctionne la rétrocession 2% à la Fondation FHT ?',
        answer: 'Sur chaque vente réalisée, 2% sont automatiquement alloués aux actions éducatives et humanitaires de la fondation FHT.',
      },
      {
        question: 'Puis-je revendre une pièce achetée sur Novakorax ?',
        answer: 'Oui, via votre espace "Mon Dressing Digital". 3% de la revente seront reversés à la Fondation FHT pour perpétuer le cercle solidaire.',
      },
    ],
  },

  // -------------------------------------------------------------
  // 2. ESPACE VENDEUR (HUB MARCHAND)
  // -------------------------------------------------------------
  vendor: {
    spaceId: 'vendor',
    title: 'Guide d’Excellence Marchande Streetwear',
    subtitle: 'Publiez vos collections, gérez vos commandes et scellez vos puces NFC.',
    roleBadge: 'Vendeur / Créateur',
    iconName: 'Store',
    steps: [
      {
        stepNumber: 1,
        title: 'Publication & Certificat Cryptographique',
        description: 'Créez vos articles avec photos haute définition. Liez chaque pièce à une clé de série NFC unique (ex: NKX-NFC-XXXXX).',
        badge: 'Catalogue Pro',
      },
      {
        stepNumber: 2,
        title: 'Préparation & Scellement Rapide',
        description: 'Dès réception d’une commande, emballez l’article sous 24h à 48h maximum dans un packaging soigné avec le sceau d’authenticité.',
        badge: 'Sous 24h/48h',
      },
      {
        stepNumber: 3,
        title: 'Passation au Coursier Novakorax',
        description: 'Transmettez le colis au livreur assigné en validant le bon de prise en charge numérique.',
        badge: 'QR Handshake',
      },
      {
        stepNumber: 4,
        title: 'Reversement Automatique des Revenus',
        description: 'Dès confirmation de réception par le client, vos gains sont débloqués de l’escrow et virés sur votre compte marchand.',
        badge: 'Paiement Garanti',
      },
    ],
    bestPractices: [
      {
        id: 'bp-v-1',
        title: 'Maintenez un inventaire en temps réel',
        description: 'Ajustez régulièrement vos stocks pour éviter toute annulation de commande.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-v-2',
        title: 'Soignez l’emballage streetwear',
        description: 'Un packaging élégant et sécurisé fidélise les acheteurs et préserve la valeur collector de la pièce.',
        impact: 'Important',
      },
      {
        id: 'bp-v-3',
        title: 'Répondez promptement via la messagerie',
        description: 'Une réponse sous 15 minutes aux clients VIP améliore significativement votre indice de recommandation IA.',
        impact: 'Recommandé',
      },
    ],
    conductRules: [
      {
        id: 'cr-v-1',
        category: 'Authenticité & Qualité',
        rule: 'Tolérance zéro pour la contrefaçon. Tout vêtement proposé doit être original, neuf ou certifié conforme aux normes de la marque.',
        enforcement: 'Fermeture immédiate de la boutique et poursuites judiciaires.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-v-2',
        category: 'Respect & Courtoisie',
        rule: 'Respect absolu des coursiers et des clients. Interdiction de toute discrimination ou propos diffamatoires.',
        enforcement: 'Gel des versements et examen par la Sentinelle Police.',
        sanctionLevel: 'Suspension Temporaire',
      },
      {
        id: 'cr-v-3',
        category: 'Litiges & Signalements',
        rule: 'En cas de défaut avéré signalé par le client, le vendeur est tenu d’assurer un échange ou un remboursement immédiat.',
        enforcement: 'Débit automatique du compte de séquestre.',
        sanctionLevel: 'Avertissement',
      },
    ],
    quickFaq: [
      {
        question: 'Comment obtenir des puces NFC officielles NTAG213 ?',
        answer: 'Commandez vos lots de puces certifiées directement depuis le sous-onglet "Puces NFC" du module 23 de votre tableau de bord.',
      },
      {
        question: 'Quand la commission FHT de 2% est-elle déduite ?',
        answer: 'La rétrocession de 2% est automatiquement calculée et prélevée lors de la libération des fonds vers votre solde disponible.',
      },
    ],
  },

  // -------------------------------------------------------------
  // 3. ESPACE LIVREUR / COURSIER PARTENAIRE
  // -------------------------------------------------------------
  courier: {
    spaceId: 'courier',
    title: 'Guide d’Exécution des Livraisons Sécurisées',
    subtitle: 'Optimisez vos itinéraires, sécurisez les remises et maximisez vos primes.',
    roleBadge: 'Livreur / Coursier',
    iconName: 'Truck',
    steps: [
      {
        stepNumber: 1,
        title: 'Prise en Charge & Vérification du Colis',
        description: 'Récupérez le colis scellé auprès de la boutique partenaire. Vérifiez l’intégrité physique de l’emballage.',
        badge: 'Check Colis',
      },
      {
        stepNumber: 2,
        title: 'Navigation GPS & Suivi Temps Réel',
        description: 'Lancez l’itinéraire calculé par l’IA. Votre position est partagée en toute transparence avec l’acheteur.',
        badge: 'GPS Actif',
      },
      {
        stepNumber: 3,
        title: 'Contact Client & Arrivée Sécurisée',
        description: 'Prévenez le client de votre arrivée imminente par appel ou message automatique.',
        badge: 'Alerte Proche',
      },
      {
        stepNumber: 4,
        title: 'Validation Cryptographique par Scan QR',
        description: 'Faites scanner le QR code de livraison sur le téléphone du client pour débloquer instantanément votre rémunération de course.',
        badge: 'Course Validée',
      },
    ],
    bestPractices: [
      {
        id: 'bp-c-1',
        title: 'Protégez les colis contre les intempéries',
        description: 'Utilisez un sac ou un coffre étanche pour préserver les articles textiles de la pluie ou de la poussière.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-c-2',
        title: 'Conduite prudente et respect du code',
        description: 'La sécurité routière prime sur la rapidité. Respectez les limitations et portez vos équipements de protection.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-c-3',
        title: 'Courtoisie et présentation soignée',
        description: 'Un accueil chaleureux vous permet d’obtenir les meilleures notes (5 étoiles) et des pourboires bonifiés.',
        impact: 'Recommandé',
      },
    ],
    conductRules: [
      {
        id: 'cr-c-1',
        category: 'Sécurité & Ponctualité',
        rule: 'Interdiction formelle d’ouvrir, d’endommager ou de substituer le contenu d’un colis scellé.',
        enforcement: 'Bannissement immédiat, blocage des gains et signalement judiciaire.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-c-2',
        category: 'Respect & Courtoisie',
        rule: 'Respect mutuel scrupuleux envers les clients et les marchands. Toute altercation verbale ou physique est strictement bannie.',
        enforcement: 'Désactivation immédiate du compte coursier.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-c-3',
        category: 'Litiges & Signalements',
        rule: 'En cas d’impossibilité de livrer (client absent ou adresse erronée), contacter immédiatement le support avant d’annuler la course.',
        enforcement: 'Contrôle GPS et journal d’audit par la Sentinelle.',
        sanctionLevel: 'Avertissement',
      },
    ],
    quickFaq: [
      {
        question: 'Comment sont versées les primes de course ?',
        answer: 'Vos gains de course et pourboires sont crédités en direct sur votre compte dès la validation du QR code client.',
      },
      {
        question: 'Que faire si le client refuse le colis ?',
        answer: 'Signalez le motif dans l’application et retournez immédiatement le colis scellé au vendeur d’origine.',
      },
    ],
  },

  // -------------------------------------------------------------
  // 4. ESPACE PROFIL & MON DRESSING DIGITAL (VAULT NFC)
  // -------------------------------------------------------------
  profile: {
    spaceId: 'profile',
    title: 'Guide de Gestion du Dressing Digital & Titres NFC',
    subtitle: 'Consultez vos passeports numériques, scannez vos puces et activez la revente.',
    roleBadge: 'Propriétaire / Collectionneur',
    iconName: 'User',
    steps: [
      {
        stepNumber: 1,
        title: 'Scan de la Puce NFC Physique',
        description: 'Approchez votre smartphone de l’étiquette de votre vêtement pour charger instantanément son titre de propriété certifié.',
        badge: 'NFC Scan',
      },
      {
        stepNumber: 2,
        title: 'Consultation du Certificat Public',
        description: 'Vérifiez le numéro de série, l’horodatage de gravure et l’empreinte cryptographique enregistrée sur la blockchain FHT.',
        badge: 'Certificat SHA-256',
      },
      {
        stepNumber: 3,
        title: 'Mise en Revente Seconde Main',
        description: 'Basculez l’option "Mettre en revente" pour afficher votre pièce sur le marketplace officiel.',
        badge: 'Marché Certifié',
      },
      {
        stepNumber: 4,
        title: 'Redevance Solidaire Automatisée',
        description: 'Lors de chaque cession, 3% du montant de revente sont automatiquement reversés à la Fondation FHT.',
        badge: 'Impact Solidaire 3%',
      },
    ],
    bestPractices: [
      {
        id: 'bp-p-1',
        title: 'Conservez l’étiquette NFC intacte',
        description: 'Ne tentez pas de découper ou perforer la puce pour maintenir la valeur collector de la pièce.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-p-2',
        title: 'Vérifiez régulièrement l’historique des cessions',
        description: 'Chaque transfert de propriétaire est immuablement tracé dans votre registre.',
        impact: 'Recommandé',
      },
      {
        id: 'bp-p-3',
        title: 'Définissez un prix de revente juste',
        description: 'Consultez la cote de la collection pour positionner votre article au meilleur prix.',
        impact: 'Important',
      },
    ],
    conductRules: [
      {
        id: 'cr-p-1',
        category: 'Authenticité & Qualité',
        rule: 'Interdiction de proposer en revente une pièce physique altérée ou différente de son certificat numérique associé.',
        enforcement: 'Révocation du titre de propriété et exclusion du Vault.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-p-2',
        category: 'Litiges & Signalements',
        rule: 'Le transfert de propriété numérique ne doit être validé qu’après réception physique complète par l’acheteur.',
        enforcement: 'Maintien de l’escrow de sécurité.',
        sanctionLevel: 'Suspension Temporaire',
      },
      {
        id: 'cr-p-3',
        category: 'Respect & Courtoisie',
        rule: 'Transparence totale sur l’état d’usure de l’article dans les descriptions de revente.',
        enforcement: 'Arbitrage par l’IA KATH.',
        sanctionLevel: 'Avertissement',
      },
    ],
    quickFaq: [
      {
        question: 'Comment partager mon certificat d’authenticité ?',
        answer: 'Cliquez sur le bouton "Certificat" pour ouvrir la page publique `/verify/[serial]` partageable à tout acheteur potentiel.',
      },
      {
        question: 'Mon smartphone est-il compatible avec la puce NFC ?',
        answer: 'Oui, tout smartphone iOS (iPhone 7+) ou Android équipé d’un lecteur NFC lit nativement la puce NXP NTAG213.',
      },
    ],
  },

  // -------------------------------------------------------------
  // 5. ESPACE FONDATION FHT (DONS & IMPACT)
  // -------------------------------------------------------------
  fht: {
    spaceId: 'fht',
    title: 'Guide d’Engagement Solidaire Fondation FHT',
    subtitle: 'Suivez la traçabilité des dons, participez aux Launchpads et gagnez du Karma.',
    roleBadge: 'Donateur / Membre Solidaire',
    iconName: 'Heart',
    steps: [
      {
        stepNumber: 1,
        title: 'Micro-Dons & Rétrocession 2%',
        description: 'Chaque commande finance les programmes éducatifs et caritatifs de la Fondation Heaven Terrence.',
        badge: 'Transparence 100%',
      },
      {
        stepNumber: 2,
        title: 'Traçabilité Blockchain & Merkle Tree',
        description: 'Chaque don est scellé dans des blocs cryptographiques vérifiables en direct sur le registre public.',
        badge: 'Merkle Shield',
      },
      {
        stepNumber: 3,
        title: 'Votes Karma sur le Launchpad 3D',
        description: 'Utilisez vos points de fidélité Karma pour voter pour les prototypes de vêtements streetwear que vous souhaitez voir produits.',
        badge: 'Gouvernance',
      },
      {
        stepNumber: 4,
        title: 'Boutique XP & Avantages Exclusifs',
        description: 'Convertissez vos points XP en badges personnalisés, accès VIP aux galas et goodies collector offerts.',
        badge: 'Récompenses',
      },
    ],
    bestPractices: [
      {
        id: 'bp-f-1',
        title: 'Consultez les bilans d’impact trimestriels',
        description: 'La fondation publie des rapports réguliers sur l’utilisation concrète des fonds alloués sur le terrain.',
        impact: 'Recommandé',
      },
      {
        id: 'bp-f-2',
        title: 'Participez aux raffles caritatives',
        description: 'Des pièces streetwear rares sont mises en jeu pour soutenir des causes spécifiques.',
        impact: 'Important',
      },
      {
        id: 'bp-f-3',
        title: 'Scellez vos dons dans les rollups de blocs',
        description: 'Participez à la validation citoyenne du registre blockchain.',
        impact: 'Recommandé',
      },
    ],
    conductRules: [
      {
        id: 'cr-f-1',
        category: 'Respect & Courtoisie',
        rule: 'Usage loyal et bienveillant des espaces de vote communautaire et de la messagerie solidaire.',
        enforcement: 'Modération par la Sentinelle Police.',
        sanctionLevel: 'Avertissement',
      },
      {
        id: 'cr-f-2',
        category: 'Sécurité & Ponctualité',
        rule: 'Interdiction de toute manipulation de votes Karma ou d’exploitation de failles sur les tirages au sort.',
        enforcement: 'Révocation des points XP et exclusion des raffles.',
        sanctionLevel: 'Suspension Temporaire',
      },
      {
        id: 'cr-f-3',
        category: 'Litiges & Signalements',
        rule: 'Toute suspicion d’irrégularité dans un don peut faire l’objet d’une mise en quarantaine AML par la Police du Système.',
        enforcement: 'Audit contradictoire obligatoire.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
    ],
    quickFaq: [
      {
        question: 'Où vont les fonds de la redevance 3% des reventes ?',
        answer: 'Ils sont intégralement injectés dans le fonds de dotation de la fondation FHT pour soutenir les jeunes créateurs et les programmes scolaires.',
      },
      {
        question: 'Comment obtenir le certificat de membre donateur ?',
        answer: 'Téléchargez votre certificat vectoriel officiel directement depuis le sous-onglet "Statut Membre" de la Fondation.',
      },
    ],
  },

  // -------------------------------------------------------------
  // 6. ESPACE SUPER HUB ADMIN (POLICE & SUPERVISION)
  // -------------------------------------------------------------
  admin: {
    spaceId: 'admin',
    title: 'Manuel Opérationnel du Super Hub Administrateur',
    subtitle: 'Supervisez les 23 modules, arbitrez les litiges et garantissez la sécurité.',
    roleBadge: 'Super Admin / Sentinelle',
    iconName: 'ShieldCheck',
    steps: [
      {
        stepNumber: 1,
        title: 'Supervision Globale & Sentinel Core',
        description: 'Vérifiez la télémétrie en temps réel, l’intégrité des bases de données et les alertes d’intrusion.',
        badge: 'Module 1',
      },
      {
        stepNumber: 2,
        title: 'Gestion des Rôles & Sécurité PostgreSQL RLS',
        description: 'Attribuez les habilitations strictes et surveillez les politiques d’isolation par utilisateur.',
        badge: 'RLS Master',
      },
      {
        stepNumber: 3,
        title: 'Scellement Blockchain & Gestion des Puces NFC',
        description: 'Gravez les clés cryptographiques et déclenchez les rollups Merkle Tree de transactions.',
        badge: 'Module 16/23',
      },
      {
        stepNumber: 4,
        title: 'Arbitrage des Litiges & Séquestres Financiers',
        description: 'Libérez les séquestres tontines et tranchez les litiges marchands/clients basés sur les preuves.',
        badge: 'Module 10',
      },
    ],
    bestPractices: [
      {
        id: 'bp-a-1',
        title: 'Activez systématiquement l’authentification forte (WebAuthn / TOTP)',
        description: 'Ne jamais partager vos accès administrateurs maîtres.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-a-2',
        title: 'Consultez les journaux d’audit avant tout arbitrage',
        description: 'Les traces de connexion et signatures de livraison fournissent une preuve irréfutable.',
        impact: 'Essentiel',
      },
      {
        id: 'bp-a-3',
        title: 'Validez les mises à jour sans interrompre les sessions actives',
        description: 'Utilisez les sous-onglets modulaires pour déployer les correctifs à chaud.',
        impact: 'Important',
      },
    ],
    conductRules: [
      {
        id: 'cr-a-1',
        category: 'Sécurité & Ponctualité',
        rule: 'Devoir de réserve et confidentialité absolue sur les données personnelles des utilisateurs (RGPD / Protection des données).',
        enforcement: 'Révocation immédiate des privilèges administratifs.',
        sanctionLevel: 'Bannissement Définitif & Révocation',
      },
      {
        id: 'cr-a-2',
        category: 'Litiges & Signalements',
        rule: 'Impartialité stricte lors du traitement des litiges financiers et des signalements de la Sentinelle Police.',
        enforcement: 'Audit contradictoire par le comité de direction.',
        sanctionLevel: 'Suspension Temporaire',
      },
      {
        id: 'cr-a-3',
        category: 'Respect & Courtoisie',
        rule: 'Assistance professionnelle et respectueuse envers les vendeurs et coursiers partenaires.',
        enforcement: 'Évaluation continue par les indicateurs de qualité IA.',
        sanctionLevel: 'Avertissement',
      },
    ],
    quickFaq: [
      {
        question: 'Comment déclencher le coupe-circuit d’urgence ?',
        answer: 'Utilisez le module 12 "Kill Switch" pour geler instantanément les transactions financières en cas d’attaque suspectée.',
      },
      {
        question: 'Comment libérer un séquestre bloqué ?',
        answer: 'Rendez-vous dans l’onglet Finance > Sous-onglet Tontines & Séquestres pour débloquer les fonds Wave / Orange Money.',
      },
    ],
  },
};

/**
 * 📜 CONDITIONS GÉNÉRALES D'UTILISATION (CGU) & CHARTE DE RESPECT TRIPARTITE
 * Document complet accessible à la demande dans la modale légale
 */
export const LEGAL_TERMS_SECTIONS: TermsSection[] = [
  // SECTION 1 : CLIENTS & ACHETEURS
  {
    id: 'terms-customer',
    role: 'customer',
    roleLabel: 'Acheteurs & Clients',
    roleIcon: 'ShoppingBag',
    title: 'Conditions Générales & Charte de Respect de l’Acheteur',
    lastUpdated: '22 Août 2026',
    summary: 'Règles régissant l’achat de vêtements streetwear, les paiements sous séquestre, le respect des livreurs et la garantie d’authenticité NFC.',
    articles: [
      {
        articleNumber: 'Art. 1',
        title: 'Authenticité & Passeport Numérique NFC',
        content: [
          'Chaque vêtement ou accessoire collector acheté sur la plateforme Novakorax est doté d’une puce NFC NTAG213 inaltérable.',
          'Le titre de propriété numérique est immuablement rattaché au compte de l’acheteur lors de la confirmation de livraison.',
          'L’acheteur dispose d’un droit inaliénable de consulter et partager publiquement son certificat d’authenticité officiel.',
        ],
        importantNotice: 'Toute tentative de piratage, falsification ou duplication de certificat cryptographique entraîne la résiliation immédiate du compte.',
      },
      {
        articleNumber: 'Art. 2',
        title: 'Paiement Sécurisé & Protection par Séquestre',
        content: [
          'Les fonds versés lors de la commande (Mobile Money Wave / Orange Money / Carte Bancaire) sont placés sous séquestre automatisé.',
          'Les fonds ne sont définitivement débloqués et versés au vendeur qu’après confirmation de la bonne réception du colis par l’acheteur (scan QR ou code PIN).',
          'En cas de non-livraison ou de défaut matériel majeur constaté au déballage, l’acheteur peut ouvrir un litige sous 48 heures.',
        ],
      },
      {
        articleNumber: 'Art. 3',
        title: 'Respect Mutuel & Sécurité des Livreurs',
        content: [
          'L’acheteur s’engage à fournir une adresse de livraison précise et à rester joignable à l’approche du coursier.',
          'La courtoisie et le respect envers les livreurs partenaires sont obligatoires. Tout comportement violent, menaçant ou discriminant fait l’objet d’un bannissement immédiat et irrévocable.',
        ],
        importantNotice: 'Zéro tolérance pour les violences physiques ou verbales envers les livreurs partenaires.',
      },
      {
        articleNumber: 'Art. 4',
        title: 'Rétrocession Solidaire & Revente Seconde Main',
        content: [
          '2% du montant de chaque achat neuf sont reversés à la Fondation Heaven Terrence (FHT).',
          'L’acheteur peut remettre sa pièce en vente sur le marché d’occasion officiel via son Dressing Digital. Une redevance de 3% sur le prix de revente sera reversée à la Fondation FHT.',
        ],
      },
    ],
  },

  // SECTION 2 : VENDEURS & MARCHANDS
  {
    id: 'terms-vendor',
    role: 'vendor',
    roleLabel: 'Vendeurs & Marchands',
    roleIcon: 'Store',
    title: 'Conditions d’Agrément Marchand & Charte de Qualité',
    lastUpdated: '22 Août 2026',
    summary: 'Normes de qualité pour les marchands streetwear, obligations de scellement NFC, délais d’expédition et politique anti-contrefaçon.',
    articles: [
      {
        articleNumber: 'Art. 1',
        title: 'Engagement d’Authenticité & Interdiction de Contrefaçon',
        content: [
          'Le marchand garantit que 100% des articles mis en vente sont originaux, neufs et conformes aux descriptions fournies.',
          'La contrefaçon est formellement bannie. Toute boutique proposant des copies ou des répliques non autorisées verra son compte immédiatement fermé et ses fonds saisis à titre conservatoire.',
        ],
        importantNotice: 'Tolérance zéro pour la contrefaçon. Signalement automatique aux autorités compétentes en cas de fraude.',
      },
      {
        articleNumber: 'Art. 2',
        title: 'Délais de Préparation & Conditionnement Soigné',
        content: [
          'Le vendeur s’engage à préparer, étiqueter et emballer chaque commande dans un délai maximal de 24 à 48 heures ouvrées.',
          'L’emballage doit être étanche et sécurisé pour préserver la valeur des créations textiles lors du transport.',
        ],
      },
      {
        articleNumber: 'Art. 3',
        title: 'Gestion des Stocks & Transparence',
        content: [
          'Le vendeur est tenu d’actualiser ses stocks réels en temps réel. Les annulations abusives pour rupture de stock répétées entraînent une dégradation de l’indice de visibilité de la boutique.',
        ],
      },
      {
        articleNumber: 'Art. 4',
        title: 'Rémunération & Rétrocession FHT',
        content: [
          'Les gains nets sont versés dès validation de la livraison par le client, déduction faite des frais de plateforme et des 2% reversés à la Fondation FHT.',
        ],
      },
    ],
  },

  // SECTION 3 : COURSIERS & LIVREURS
  {
    id: 'terms-courier',
    role: 'courier',
    roleLabel: 'Coursiers & Livreurs Partenaires',
    roleIcon: 'Truck',
    title: 'Charte d’Excellence & de Sécurité du Livreur',
    lastUpdated: '22 Août 2026',
    summary: 'Règles de prise en charge, sécurité routière, protocoles de remise sécurisée par QR Code et primes de performance.',
    articles: [
      {
        articleNumber: 'Art. 1',
        title: 'Intégrité des Colis & Prise en Charge',
        content: [
          'Le coursier s’engage à transporter les colis dans des conditions optimales (coffre ou sac étanche et propre).',
          'Il est strictement interdit d’ouvrir, d’altérer ou de détériorer les colis confiés sous peine de radiation immédiate.',
        ],
      },
      {
        articleNumber: 'Art. 2',
        title: 'Sécurité Routière & Déontologie',
        content: [
          'Le livreur s’engage à respecter scrupuleusement le code de la route et à porter ses équipements de sécurité individuels (casque, gilet haute visibilité).',
          'Une attitude polie, professionnelle et bienveillante est exigée lors de chaque interaction avec les marchands et les clients.',
        ],
        importantNotice: 'Le respect du code de la route et la sécurité des personnes prévalent sur tout impératif d’horaire.',
      },
      {
        articleNumber: 'Art. 3',
        title: 'Protocole de Validation de Livraison par Scan QR',
        content: [
          'La remise du colis doit être obligatoirement validée par le scan du code QR ou la saisie du code PIN fourni par le client destinataire.',
          'Aucune course ne peut être déclarée comme livrée sans validation effective de ce protocole sécurisé.',
        ],
      },
      {
        articleNumber: 'Art. 4',
        title: 'Paiement des Courses & Primes d’Excellence',
        content: [
          'Le paiement de la course est débloqué et crédité en temps réel dès la validation du scan de fin de livraison.',
          'Les pourboires versés par les clients sont reversés à 100% au coursier partenaire sans aucune commission.',
        ],
      },
    ],
  },
];

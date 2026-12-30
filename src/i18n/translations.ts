import { ytPlayables } from '../sdk/ytPlayables';

export type LocaleCode =
  | 'en'
  | 'es'
  | 'pt'
  | 'fr'
  | 'de'
  | 'hi'
  | 'ja'
  | 'ko'
  | 'zh-Hans'
  | 'zh-Hant';

export const SUPPORTED_LOCALES: { code: LocaleCode; badge: string }[] = [
  { code: 'en', badge: 'EN' },
  { code: 'es', badge: 'ES' },
  { code: 'pt', badge: 'PT' },
  { code: 'fr', badge: 'FR' },
  { code: 'de', badge: 'DE' },
  { code: 'hi', badge: 'HI' },
  { code: 'ja', badge: 'JA' },
  { code: 'ko', badge: 'KO' },
  { code: 'zh-Hans', badge: '简中' },
  { code: 'zh-Hant', badge: '繁中' },
];

export interface TranslationDict {
  bootInit: string;
  bootLoadSave: string;
  menuTagline: string;
  best: string;
  sector: string;
  coins: string;
  score: string;
  launchSector: string;
  hangarBtn: string;
  readyBadge: string;
  hintTouch: string;
  hintDesktop: string;
  hangarTitle: string;
  hangarSubtitle: string;
  hullTitle: string;
  hullDesc: string;
  fireRateTitle: string;
  fireRateDesc: string;
  magnetTitle: string;
  magnetDesc: string;
  spreadTitle: string;
  spreadDesc: string;
  maxed: string;
  needMore: string;
  supplyDrop: string;
  optionalVideoNeverReq: string;
  optionalVideo: string;
  requestingAd: string;
  coinsAdded: string;
  adSkippedHangar: string;
  adUnavailableHangar: string;
  sectorLabel: string;
  sectorBoss: string;
  bossIncoming: string;
  gamePaused: string;
  resume: string;
  restartSector: string;
  soundOn: string;
  soundOff: string;
  exitToMenu: string;
  missionComplete: string;
  sectorCleared: string;
  levelCompleteHint: string;
  doubleCoins: string;
  noCoinsToDouble: string;
  bonusClaimed: string;
  bonusAddedNext: string;
  noAdBonus: string;
  nextSector: string;
  loadingNextSector: string;
  hangarShort: string;
  mainMenu: string;
  shieldDepleted: string;
  gameOverHint: string;
  reviveBtn: string;
  reviveSub: string;
  adNotCompleted: string;
  playAgain: string;
  startingNewRun: string;
  simDoubleTitle: string;
  simSupplyTitle: string;
  simReviveTitle: string;
}

const EN: TranslationDict = {
  bootInit: 'Initializing Playables SDK...',
  bootLoadSave: 'Loading Cloud Save...',
  menuTagline: 'ARCADE SECTOR RUNNER',
  best: 'BEST',
  sector: 'SECTOR',
  coins: 'COINS',
  score: 'SCORE',
  launchSector: 'LAUNCH SECTOR {n}',
  hangarBtn: 'SHIP HANGAR & PERKS',
  readyBadge: '{n} READY',
  hintTouch: 'Touch & drag anywhere to steer',
  hintDesktop: 'Drag with mouse or use WASD / Arrows',
  hangarTitle: 'HANGAR',
  hangarSubtitle: 'Upgrade ship systems with Star Coins',
  hullTitle: 'Hull Shield',
  hullDesc: '+1 Max Shield Hit per run',
  fireRateTitle: 'Pulse Cannon',
  fireRateDesc: 'Faster plasma fire rate',
  magnetTitle: 'Star Magnet',
  magnetDesc: 'Wider coin pickup radius',
  spreadTitle: 'Multi-Barrel',
  spreadDesc: 'Add twin / triple blasters',
  maxed: 'MAXED',
  needMore: 'Need {n} more',
  supplyDrop: 'SUPPLY DROP: +100 COINS',
  optionalVideoNeverReq: 'Optional video reward • Never required',
  optionalVideo: 'Optional video reward',
  requestingAd: 'Requesting optional rewarded ad...',
  coinsAdded: '+100 Star Coins added!',
  adSkippedHangar: 'Ad skipped — earn coins in sectors anytime!',
  adUnavailableHangar: 'Ad unavailable right now — earn coins in sectors!',
  sectorLabel: 'SECTOR {n}',
  sectorBoss: 'SECTOR BOSS',
  bossIncoming: 'SECTOR {n} BOSS INCOMING',
  gamePaused: 'GAME PAUSED',
  resume: 'RESUME',
  restartSector: 'RESTART SECTOR',
  soundOn: 'SOUND: ON',
  soundOff: 'SOUND: OFF',
  exitToMenu: 'EXIT TO MENU',
  missionComplete: 'MISSION COMPLETE',
  sectorCleared: 'SECTOR {n} CLEARED',
  levelCompleteHint: 'Optional perk or proceed straight to the next sector',
  doubleCoins: 'DOUBLE COINS (+{n})',
  noCoinsToDouble: 'NO COINS TO DOUBLE',
  bonusClaimed: '2X BONUS CLAIMED',
  bonusAddedNext: 'Bonus coins added! Ready for next sector.',
  noAdBonus: 'No ad bonus claimed — tap Next Sector anytime.',
  nextSector: 'NEXT SECTOR ({n})',
  loadingNextSector: 'Loading next sector...',
  hangarShort: 'HANGAR',
  mainMenu: 'MAIN MENU',
  shieldDepleted: 'SHIELD DEPLETED',
  gameOverHint: 'Revive with a video or jump right back in',
  reviveBtn: 'REVIVE + FULL SHIELD',
  reviveSub: 'Second chance • Continue right here',
  adNotCompleted: 'Ad not completed — play again or return to menu.',
  playAgain: 'PLAY AGAIN',
  startingNewRun: 'Starting new run...',
  simDoubleTitle: 'Double Sector {n} Coins (+{c})',
  simSupplyTitle: 'Supply Drop: +100 Star Coins',
  simReviveTitle: 'Second Chance: Full Shield Revive',
};

const TRANSLATIONS: Record<LocaleCode, TranslationDict> = {
  en: EN,
  es: {
    bootInit: 'Iniciando SDK de Playables...',
    bootLoadSave: 'Cargando guardado en la nube...',
    menuTagline: 'CORREDOR ESPACIAL ARCADE',
    best: 'RÉCORD',
    sector: 'SECTOR',
    coins: 'MONEDAS',
    score: 'PUNTOS',
    launchSector: 'JUGAR SECTOR {n}',
    hangarBtn: 'HANGAR Y MEJORAS',
    readyBadge: '{n} LISTO',
    hintTouch: 'Toca y arrastra para pilotar',
    hintDesktop: 'Arrastra con el ratón o usa WASD / Flechas',
    hangarTitle: 'HANGAR',
    hangarSubtitle: 'Mejora tu nave con monedas estelares',
    hullTitle: 'Escudo del Casco',
    hullDesc: '+1 impacto de escudo por partida',
    fireRateTitle: 'Cañón de Pulsos',
    fireRateDesc: 'Disparo de plasma más rápido',
    magnetTitle: 'Imán Estelar',
    magnetDesc: 'Mayor radio de recogida',
    spreadTitle: 'Multicañón',
    spreadDesc: 'Añade cañones dobles o triples',
    maxed: 'MÁX',
    needMore: 'Faltan {n}',
    supplyDrop: 'SUMINISTRO: +100 MONEDAS',
    optionalVideoNeverReq: 'Anuncio opcional • Nunca obligatorio',
    optionalVideo: 'Recompensa de video opcional',
    requestingAd: 'Solicitando anuncio con recompensa...',
    coinsAdded: '+100 monedas añadidas!',
    adSkippedHangar: 'Anuncio omitido — gana monedas jugando.',
    adUnavailableHangar: 'Anuncio no disponible — gana monedas jugando.',
    sectorLabel: 'SECTOR {n}',
    sectorBoss: 'JEFE DE SECTOR',
    bossIncoming: 'JEFE DEL SECTOR {n}',
    gamePaused: 'JUEGO EN PAUSA',
    resume: 'REANUDAR',
    restartSector: 'REINICIAR SECTOR',
    soundOn: 'SONIDO: SÍ',
    soundOff: 'SONIDO: NO',
    exitToMenu: 'MENÚ PRINCIPAL',
    missionComplete: 'MISIÓN COMPLETADA',
    sectorCleared: 'SECTOR {n} SUPERADO',
    levelCompleteHint: 'Elige una ventaja opcional o continúa',
    doubleCoins: 'DOBLE MONEDAS (+{n})',
    noCoinsToDouble: 'SIN MONEDAS PARA DUPLICAR',
    bonusClaimed: 'BONO 2X RECLAMADO',
    bonusAddedNext: '¡Monedas añadidas! Listo para avanzar.',
    noAdBonus: 'Sin bono — pulsa Siguiente Sector.',
    nextSector: 'SIGUIENTE SECTOR ({n})',
    loadingNextSector: 'Cargando siguiente sector...',
    hangarShort: 'HANGAR',
    mainMenu: 'MENÚ',
    shieldDepleted: 'ESCUDO AGOTADO',
    gameOverHint: 'Revive con un video o vuelve a intentarlo',
    reviveBtn: 'REVIVIR + ESCUDO COMPLETO',
    reviveSub: 'Segunda oportunidad • Sigue aquí',
    adNotCompleted: 'Anuncio no completado — juega de nuevo o sal.',
    playAgain: 'JUGAR DE NUEVO',
    startingNewRun: 'Iniciando nueva partida...',
    simDoubleTitle: 'Duplicar monedas del sector {n} (+{c})',
    simSupplyTitle: 'Suministro: +100 monedas',
    simReviveTitle: 'Segunda oportunidad: Escudo completo',
  },
  pt: {
    bootInit: 'Iniciando SDK do Playables...',
    bootLoadSave: 'Carregando salvamento na nuvem...',
    menuTagline: 'CORREDOR ESPACIAL ARCADE',
    best: 'RECORDE',
    sector: 'SETOR',
    coins: 'MOEDAS',
    score: 'PONTOS',
    launchSector: 'INICIAR SETOR {n}',
    hangarBtn: 'HANGAR E MELHORIAS',
    readyBadge: '{n} PRONTO',
    hintTouch: 'Toque e arraste para pilotar',
    hintDesktop: 'Arraste com o mouse ou use WASD / Setas',
    hangarTitle: 'HANGAR',
    hangarSubtitle: 'Melhore sua nave com Moedas Estelares',
    hullTitle: 'Escudo do Casco',
    hullDesc: '+1 escudo máximo por partida',
    fireRateTitle: 'Canhão de Pulso',
    fireRateDesc: 'Cadência de disparo mais rápida',
    magnetTitle: 'Ímã Estelar',
    magnetDesc: 'Maior raio de coleta de moedas',
    spreadTitle: 'Multicanhão',
    spreadDesc: 'Adiciona tiros duplos ou triplos',
    maxed: 'MÁX',
    needMore: 'Faltam {n}',
    supplyDrop: 'SUPRIMENTO: +100 MOEDAS',
    optionalVideoNeverReq: 'Vídeo opcional • Nunca obrigatório',
    optionalVideo: 'Recompensa em vídeo opcional',
    requestingAd: 'Solicitando anúncio premiado...',
    coinsAdded: '+100 moedas adicionadas!',
    adSkippedHangar: 'Anúncio pulado — ganhe moedas nos setores.',
    adUnavailableHangar: 'Anúncio indisponível — jogue para ganhar.',
    sectorLabel: 'SETOR {n}',
    sectorBoss: 'CHEFE DO SETOR',
    bossIncoming: 'CHEFE DO SETOR {n}',
    gamePaused: 'JOGO PAUSADO',
    resume: 'CONTINUAR',
    restartSector: 'REINICIAR SETOR',
    soundOn: 'SOM: LIGADO',
    soundOff: 'SOM: DESLIGADO',
    exitToMenu: 'MENU PRINCIPAL',
    missionComplete: 'MISSÃO CONCLUÍDA',
    sectorCleared: 'SETOR {n} CONCLUÍDO',
    levelCompleteHint: 'Pegue um bônus opcional ou avance',
    doubleCoins: 'DOBRAR MOEDAS (+{n})',
    noCoinsToDouble: 'SEM MOEDAS PARA DOBRAR',
    bonusClaimed: 'BÔNUS 2X RESGATADO',
    bonusAddedNext: 'Moedas extras adicionadas!',
    noAdBonus: 'Sem bônus — toque em Próximo Setor.',
    nextSector: 'PRÓXIMO SETOR ({n})',
    loadingNextSector: 'Carregando próximo setor...',
    hangarShort: 'HANGAR',
    mainMenu: 'MENU',
    shieldDepleted: 'ESCUDO ESGOTADO',
    gameOverHint: 'Reviva com um vídeo ou jogue novamente',
    reviveBtn: 'REVIVER + ESCUDO CHEIO',
    reviveSub: 'Segunda chance • Continue daqui',
    adNotCompleted: 'Anúncio não concluído — tente novamente.',
    playAgain: 'JOGAR DE NOVO',
    startingNewRun: 'Iniciando nova partida...',
    simDoubleTitle: 'Dobrar moedas do setor {n} (+{c})',
    simSupplyTitle: 'Suprimento: +100 moedas',
    simReviveTitle: 'Segunda chance: Escudo cheio',
  },
  fr: {
    bootInit: 'Initialisation du SDK Playables...',
    bootLoadSave: 'Chargement de la sauvegarde...',
    menuTagline: 'ARCADE SECTOR RUNNER',
    best: 'RECORD',
    sector: 'SECTEUR',
    coins: 'PIÈCES',
    score: 'SCORE',
    launchSector: 'LANCER SECTEUR {n}',
    hangarBtn: 'HANGAR ET BONUS',
    readyBadge: '{n} PRÊT',
    hintTouch: 'Touchez et glissez pour piloter',
    hintDesktop: 'Glissez à la souris ou WASD / Flèches',
    hangarTitle: 'HANGAR',
    hangarSubtitle: 'Améliorez votre vaisseau avec des pièces',
    hullTitle: 'Bouclier de Coque',
    hullDesc: '+1 point de bouclier par partie',
    fireRateTitle: 'Canon à Impulsions',
    fireRateDesc: 'Cadence de tir plus rapide',
    magnetTitle: 'Aimant Stellaire',
    magnetDesc: 'Rayon de collecte élargi',
    spreadTitle: 'Multi-Canons',
    spreadDesc: 'Tir double ou triple',
    maxed: 'MAX',
    needMore: 'Manque {n}',
    supplyDrop: 'RAVITAILLEMENT : +100 PIÈCES',
    optionalVideoNeverReq: 'Vidéo optionnelle • Jamais requise',
    optionalVideo: 'Récompense vidéo optionnelle',
    requestingAd: 'Chargement de la publicité...',
    coinsAdded: '+100 pièces ajoutées !',
    adSkippedHangar: 'Publicité ignorée — jouez pour gagner.',
    adUnavailableHangar: 'Publicité indisponible pour le moment.',
    sectorLabel: 'SECTEUR {n}',
    sectorBoss: 'BOSS DU SECTEUR',
    bossIncoming: 'BOSS SECTEUR {n} EN APPROCHE',
    gamePaused: 'PAUSE',
    resume: 'REPRENDRE',
    restartSector: 'RECOMMENCER',
    soundOn: 'SON : ACTIVÉ',
    soundOff: 'SON : COUPÉ',
    exitToMenu: 'MENU PRINCIPAL',
    missionComplete: 'MISSION ACCOMPLIE',
    sectorCleared: 'SECTEUR {n} TERMINÉ',
    levelCompleteHint: 'Bonus optionnel ou secteur suivant',
    doubleCoins: 'DOUBLER LES PIÈCES (+{n})',
    noCoinsToDouble: 'AUCUNE PIÈCE À DOUBLER',
    bonusClaimed: 'BONUS 2X OBTENU',
    bonusAddedNext: 'Pièces ajoutées ! Prêt pour la suite.',
    noAdBonus: 'Aucun bonus — continuez quand vous voulez.',
    nextSector: 'SECTEUR SUIVANT ({n})',
    loadingNextSector: 'Chargement du secteur...',
    hangarShort: 'HANGAR',
    mainMenu: 'MENU',
    shieldDepleted: 'BOUCLIER ÉPUISÉ',
    gameOverHint: 'Ressuscitez avec une vidéo ou rejouez',
    reviveBtn: 'REVIVRE + BOUCLIER MAX',
    reviveSub: 'Seconde chance • Reprendre ici',
    adNotCompleted: 'Vidéo incomplète — rejouez ou quittez.',
    playAgain: 'REJOUER',
    startingNewRun: 'Nouvelle partie...',
    simDoubleTitle: 'Doubler les pièces secteur {n} (+{c})',
    simSupplyTitle: 'Ravitaillement : +100 pièces',
    simReviveTitle: 'Seconde chance : Bouclier max',
  },
  de: {
    bootInit: 'Playables-SDK wird initialisiert...',
    bootLoadSave: 'Cloud-Speicherstand wird geladen...',
    menuTagline: 'ARCADE-SEKTOR-SHOOTER',
    best: 'REKORD',
    sector: 'SEKTOR',
    coins: 'MÜNZEN',
    score: 'PUNKTE',
    launchSector: 'SEKTOR {n} STARTEN',
    hangarBtn: 'HANGAR & UPGRADES',
    readyBadge: '{n} BEREIT',
    hintTouch: 'Zum Steuern tippen & ziehen',
    hintDesktop: 'Mit Maus ziehen oder WASD / Pfeile',
    hangarTitle: 'HANGAR',
    hangarSubtitle: 'Schiff mit Sternmünzen verbessern',
    hullTitle: 'Rumpfschild',
    hullDesc: '+1 Schildtreffer pro Lauf',
    fireRateTitle: 'Impulskanone',
    fireRateDesc: 'Schnellere Plasma-Feuerrate',
    magnetTitle: 'Sternmagnet',
    magnetDesc: 'Größerer Sammelradius',
    spreadTitle: 'Mehrfachlauf',
    spreadDesc: 'Doppel- oder Dreifach-Laser',
    maxed: 'MAX',
    needMore: 'Noch {n}',
    supplyDrop: 'VORRAT: +100 MÜNZEN',
    optionalVideoNeverReq: 'Optionales Video • Nie erforderlich',
    optionalVideo: 'Optionale Videobelohnung',
    requestingAd: 'Optionales Werbevideo wird geladen...',
    coinsAdded: '+100 Münzen hinzugefügt!',
    adSkippedHangar: 'Video übersprungen — spiele Sektoren.',
    adUnavailableHangar: 'Video derzeit nicht verfügbar.',
    sectorLabel: 'SEKTOR {n}',
    sectorBoss: 'SEKTOR-BOSS',
    bossIncoming: 'SEKTOR-{n}-BOSS NÄHERT SICH',
    gamePaused: 'PAUSIERT',
    resume: 'WEITER',
    restartSector: 'SEKTOR NEU STARTEN',
    soundOn: 'TON: AN',
    soundOff: 'TON: AUS',
    exitToMenu: 'HAUPTMENÜ',
    missionComplete: 'MISSION ERFÜLLT',
    sectorCleared: 'SEKTOR {n} GESCHAFFT',
    levelCompleteHint: 'Optionaler Bonus oder direkt weiter',
    doubleCoins: 'MÜNZEN VERDOPPELN (+{n})',
    noCoinsToDouble: 'KEINE MÜNZEN ZUM VERDOPPELN',
    bonusClaimed: '2X-BONUS ERHALTEN',
    bonusAddedNext: 'Bonusmünzen erhalten!',
    noAdBonus: 'Kein Bonus — jederzeit weiter spielen.',
    nextSector: 'NÄCHSTER SEKTOR ({n})',
    loadingNextSector: 'Nächster Sektor wird geladen...',
    hangarShort: 'HANGAR',
    mainMenu: 'MENÜ',
    shieldDepleted: 'SCHILD ERSCHÖPFT',
    gameOverHint: 'Per Video wiederbeleben oder neu starten',
    reviveBtn: 'WIEDERBELEBEN + VOLLSCHILD',
    reviveSub: 'Zweite Chance • Hier fortsetzen',
    adNotCompleted: 'Video abgebrochen — neu starten oder Menü.',
    playAgain: 'NOCHMAL SPIELEN',
    startingNewRun: 'Neuer Lauf startet...',
    simDoubleTitle: 'Sektor-{n}-Münzen verdoppeln (+{c})',
    simSupplyTitle: 'Vorrat: +100 Münzen',
    simReviveTitle: 'Zweite Chance: Vollschild',
  },
  hi: {
    bootInit: 'Playables SDK शुरू हो रहा है...',
    bootLoadSave: 'क्लाउड सेव लोड हो रहा है...',
    menuTagline: 'आर्केड स्पेस शूटर',
    best: 'सर्वश्रेष्ठ',
    sector: 'सेक्टर',
    coins: 'सिक्के',
    score: 'स्कोर',
    launchSector: 'सेक्टर {n} शुरू करें',
    hangarBtn: 'हैंगर और अपग्रेड',
    readyBadge: '{n} तैयार',
    hintTouch: 'चलाने के लिए कहीं भी खींचें',
    hintDesktop: 'माउस से खींचें या WASD / एरो दबाएं',
    hangarTitle: 'हैंगर',
    hangarSubtitle: 'स्टार सिक्कों से जहाज अपग्रेड करें',
    hullTitle: 'शील्ड कवच',
    hullDesc: 'प्रति रन +1 अतिरिक्त शील्ड',
    fireRateTitle: 'पल्स कैनन',
    fireRateDesc: 'तेज़ प्लाज़्मा फायर रेट',
    magnetTitle: 'स्टार मैग्नेट',
    magnetDesc: 'सिक्के खींचने की बड़ी रेंज',
    spreadTitle: 'मल्टी-बैरल',
    spreadDesc: 'डबल या ट्रिपल लेज़र जोड़ें',
    maxed: 'अधिकतम',
    needMore: '{n} और चाहिए',
    supplyDrop: 'सप्लाई ड्रॉप: +100 सिक्के',
    optionalVideoNeverReq: 'वैकल्पिक विज्ञापन • अनिवार्य नहीं',
    optionalVideo: 'वैकल्पिक वीडियो इनाम',
    requestingAd: 'वैकल्पिक विज्ञापन लोड हो रहा है...',
    coinsAdded: '+100 सिक्के जोड़े गए!',
    adSkippedHangar: 'विज्ञापन छोड़ा गया — खेलकर सिक्के कमाएं।',
    adUnavailableHangar: 'विज्ञापन अभी उपलब्ध नहीं है।',
    sectorLabel: 'सेक्टर {n}',
    sectorBoss: 'सेक्टर बॉस',
    bossIncoming: 'सेक्टर {n} बॉस आ रहा है',
    gamePaused: 'गेम रुका हुआ है',
    resume: 'जारी रखें',
    restartSector: 'सेक्टर फिर शुरू करें',
    soundOn: 'आवाज़: चालू',
    soundOff: 'आवाज़: बंद',
    exitToMenu: 'मुख्य मेनू',
    missionComplete: 'मिशन पूरा हुआ',
    sectorCleared: 'सेक्टर {n} पार!',
    levelCompleteHint: 'वैकल्पिक बोनस लें या आगे बढ़ें',
    doubleCoins: '2X सिक्के पाएं (+{n})',
    noCoinsToDouble: 'दोगुना करने के लिए सिक्के नहीं',
    bonusClaimed: '2X बोनस मिल गया',
    bonusAddedNext: 'बोनस सिक्के जुड़ गए!',
    noAdBonus: 'कोई बोनस नहीं — अगले सेक्टर में जाएं।',
    nextSector: 'अगला सेक्टर ({n})',
    loadingNextSector: 'अगला सेक्टर लोड हो रहा है...',
    hangarShort: 'हैंगर',
    mainMenu: 'मुख्य मेनू',
    shieldDepleted: 'शील्ड खत्म',
    gameOverHint: 'विज्ञापन से रिवाइव करें या फिर खेलें',
    reviveBtn: 'रिवाइव + पूरी शील्ड',
    reviveSub: 'दूसरा मौका • यहीं से जारी रखें',
    adNotCompleted: 'विज्ञापन पूरा नहीं हुआ — फिर खेलें।',
    playAgain: 'फिर से खेलें',
    startingNewRun: 'नया रन शुरू हो रहा है...',
    simDoubleTitle: 'सेक्टर {n} सिक्के दोगुने (+{c})',
    simSupplyTitle: 'सप्लाई ड्रॉप: +100 सिक्के',
    simReviveTitle: 'दूसरा मौका: पूरी शील्ड',
  },
  ja: {
    bootInit: 'Playables SDK 初期化中...',
    bootLoadSave: 'クラウドセーブ読込中...',
    menuTagline: 'アーケード・スペースシューター',
    best: 'ベスト',
    sector: 'セクター',
    coins: 'コイン',
    score: 'スコア',
    launchSector: 'セクター {n} 出撃',
    hangarBtn: 'ハンガー・強化',
    readyBadge: '{n} 強化可',
    hintTouch: '画面をドラッグして操作',
    hintDesktop: 'マウスドラッグ / WASD・矢印キー',
    hangarTitle: 'ハンガー',
    hangarSubtitle: 'スターコインで機体を強化',
    hullTitle: 'ハルシールド',
    hullDesc: '最大シールド +1',
    fireRateTitle: 'パルスカノン',
    fireRateDesc: '連射速度アップ',
    magnetTitle: 'スターマグネット',
    magnetDesc: 'コイン回収範囲拡大',
    spreadTitle: 'マルチバレル',
    spreadDesc: '2連・3連レーザー追加',
    maxed: 'MAX',
    needMore: 'あと {n}',
    supplyDrop: '補給物資: +100 コイン',
    optionalVideoNeverReq: '任意動画リワード • 必須ではありません',
    optionalVideo: '任意動画リワード',
    requestingAd: '広告を読み込み中...',
    coinsAdded: '+100 コイン獲得！',
    adSkippedHangar: 'スキップしました。プレイで獲得できます。',
    adUnavailableHangar: '現在広告を利用できません。',
    sectorLabel: 'セクター {n}',
    sectorBoss: 'セクターボス',
    bossIncoming: 'セクター {n} ボス接近中',
    gamePaused: '一時停止',
    resume: '再開',
    restartSector: 'セクターをやり直す',
    soundOn: 'サウンド: ON',
    soundOff: 'サウンド: OFF',
    exitToMenu: 'メニューへ戻る',
    missionComplete: 'ミッション完了',
    sectorCleared: 'セクター {n} クリア',
    levelCompleteHint: '任意ボーナスまたは次のセクターへ',
    doubleCoins: 'コイン2倍 (+{n})',
    noCoinsToDouble: '2倍にするコインがありません',
    bonusClaimed: '2倍ボーナス獲得済み',
    bonusAddedNext: 'ボーナス獲得！次へ進めます。',
    noAdBonus: 'ボーナスなし — そのまま次へ進めます。',
    nextSector: '次のセクター ({n})',
    loadingNextSector: '次のセクターへ移動中...',
    hangarShort: 'ハンガー',
    mainMenu: 'メニュー',
    shieldDepleted: 'シールド消失',
    gameOverHint: '動画で復活するか、もう一度挑戦',
    reviveBtn: '復活 + シールド全快',
    reviveSub: 'セカンドチャンス • ここから再開',
    adNotCompleted: '広告が完了しませんでした。',
    playAgain: 'もう一度プレイ',
    startingNewRun: '新しく開始中...',
    simDoubleTitle: 'セクター {n} コイン2倍 (+{c})',
    simSupplyTitle: '補給物資: +100 コイン',
    simReviveTitle: 'セカンドチャンス: シールド全快',
  },
  ko: {
    bootInit: 'Playables SDK 초기화 중...',
    bootLoadSave: '클라우드 저장 불러오는 중...',
    menuTagline: '아케이드 섹터 슈터',
    best: '최고점',
    sector: '섹터',
    coins: '코인',
    score: '점수',
    launchSector: '섹터 {n} 출격',
    hangarBtn: '격납고 & 업그레이드',
    readyBadge: '{n} 가능',
    hintTouch: '화면을 드래그하여 조종',
    hintDesktop: '마우스 드래그 또는 WASD / 방향키',
    hangarTitle: '격납고',
    hangarSubtitle: '스타 코인으로 함선 강화',
    hullTitle: '선체 실드',
    hullDesc: '최대 실드 +1',
    fireRateTitle: '펄스 캐논',
    fireRateDesc: '플라즈마 연사 속도 증가',
    magnetTitle: '스타 마그넷',
    magnetDesc: '코인 흡수 범위 증가',
    spreadTitle: '멀티 배럴',
    spreadDesc: '2연장 / 3연장 레이저 추가',
    maxed: '최대',
    needMore: '{n} 더 필요',
    supplyDrop: '보급품: +100 코인',
    optionalVideoNeverReq: '선택형 광고 보상 • 필수 아님',
    optionalVideo: '선택형 광고 보상',
    requestingAd: '선택형 광고 요청 중...',
    coinsAdded: '+100 코인 획득!',
    adSkippedHangar: '광고를 건너뛰었습니다.',
    adUnavailableHangar: '현재 광고를 불러올 수 없습니다.',
    sectorLabel: '섹터 {n}',
    sectorBoss: '섹터 보스',
    bossIncoming: '섹터 {n} 보스 출현',
    gamePaused: '일시정지',
    resume: '계속하기',
    restartSector: '섹터 재시작',
    soundOn: '사운드: 켜짐',
    soundOff: '사운드: 꺼짐',
    exitToMenu: '메인 메뉴',
    missionComplete: '임무 완료',
    sectorCleared: '섹터 {n} 클리어',
    levelCompleteHint: '선택 보너스 또는 다음 섹터로 이동',
    doubleCoins: '코인 2배 (+{n})',
    noCoinsToDouble: '2배로 할 코인 없음',
    bonusClaimed: '2배 보너스 수령됨',
    bonusAddedNext: '보너스 코인 지급 완료!',
    noAdBonus: '보너스 없음 — 바로 다음 섹터로 이동하세요.',
    nextSector: '다음 섹터 ({n})',
    loadingNextSector: '다음 섹터 불러오는 중...',
    hangarShort: '격납고',
    mainMenu: '메인 메뉴',
    shieldDepleted: '실드 소진',
    gameOverHint: '광고로 부활하거나 다시 도전하세요',
    reviveBtn: '부활 + 실드 최대',
    reviveSub: '세컨드 찬스 • 여기서 계속하기',
    adNotCompleted: '광고가 완료되지 않았습니다.',
    playAgain: '다시 플레이',
    startingNewRun: '새 게임 시작 중...',
    simDoubleTitle: '섹터 {n} 코인 2배 (+{c})',
    simSupplyTitle: '보급품: +100 코인',
    simReviveTitle: '세컨드 찬스: 실드 최대',
  },
  'zh-Hans': {
    bootInit: '正在初始化 Playables SDK...',
    bootLoadSave: '正在加载云存档...',
    menuTagline: '街机星区射击',
    best: '最高分',
    sector: '星区',
    coins: '金币',
    score: '得分',
    launchSector: '进入星区 {n}',
    hangarBtn: '机库与升级',
    readyBadge: '{n} 可升',
    hintTouch: '触摸并拖动任意位置控制飞船',
    hintDesktop: '鼠标拖动或使用 WASD / 方向键',
    hangarTitle: '机库',
    hangarSubtitle: '使用星币升级飞船系统',
    hullTitle: '船体护盾',
    hullDesc: '每局最大护盾 +1',
    fireRateTitle: '脉冲加农炮',
    fireRateDesc: '提升等离子射速',
    magnetTitle: '星币磁铁',
    magnetDesc: '扩大金币吸附范围',
    spreadTitle: '多管激光',
    spreadDesc: '解锁双发/三发散射',
    maxed: '已满级',
    needMore: '还差 {n}',
    supplyDrop: '补给空投：+100 金币',
    optionalVideoNeverReq: '可选视频奖励 • 绝非强制',
    optionalVideo: '可选视频奖励',
    requestingAd: '正在请求激励广告...',
    coinsAdded: '已获得 +100 星币！',
    adSkippedHangar: '已跳过广告 — 可通过战斗赚取金币。',
    adUnavailableHangar: '暂无可用广告 — 继续战斗赚取金币！',
    sectorLabel: '星区 {n}',
    sectorBoss: '星区首领',
    bossIncoming: '星区 {n} 首领来袭',
    gamePaused: '游戏暂停',
    resume: '继续游戏',
    restartSector: '重玩本星区',
    soundOn: '音效：开',
    soundOff: '音效：关',
    exitToMenu: '返回主菜单',
    missionComplete: '任务完成',
    sectorCleared: '星区 {n} 通关',
    levelCompleteHint: '领取可选奖励或直接进入下一星区',
    doubleCoins: '双倍金币 (+{n})',
    noCoinsToDouble: '无可翻倍金币',
    bonusClaimed: '已领取双倍奖励',
    bonusAddedNext: '奖励已发放！准备进入下一星区。',
    noAdBonus: '未领取广告奖励 — 随时可继续。',
    nextSector: '下一星区 ({n})',
    loadingNextSector: '正在加载下一星区...',
    hangarShort: '机库',
    mainMenu: '主菜单',
    shieldDepleted: '护盾耗尽',
    gameOverHint: '观看视频复活或立即重新开始',
    reviveBtn: '复活 + 满护盾',
    reviveSub: '第二次机会 • 原地继续',
    adNotCompleted: '广告未完成 — 可重玩或返回菜单。',
    playAgain: '再玩一次',
    startingNewRun: '正在开始新一局...',
    simDoubleTitle: '星区 {n} 金币翻倍 (+{c})',
    simSupplyTitle: '补给空投：+100 星币',
    simReviveTitle: '第二次机会：满护盾复活',
  },
  'zh-Hant': {
    bootInit: '正在初始化 Playables SDK...',
    bootLoadSave: '正在載入雲端存檔...',
    menuTagline: '街機星區射擊',
    best: '最高分',
    sector: '星區',
    coins: '金幣',
    score: '分數',
    launchSector: '進入星區 {n}',
    hangarBtn: '機庫與升級',
    readyBadge: '{n} 可升',
    hintTouch: '觸控並拖曳任意位置操縱',
    hintDesktop: '滑鼠拖曳或使用 WASD / 方向鍵',
    hangarTitle: '機庫',
    hangarSubtitle: '使用星幣升級飛船系統',
    hullTitle: '船體護盾',
    hullDesc: '每局最大護盾 +1',
    fireRateTitle: '脈衝加農砲',
    fireRateDesc: '提升電漿射速',
    magnetTitle: '星幣磁鐵',
    magnetDesc: '擴大金幣吸附範圍',
    spreadTitle: '多管雷射',
    spreadDesc: '解鎖雙發/三發散射',
    maxed: '已滿級',
    needMore: '還差 {n}',
    supplyDrop: '補給空投：+100 金幣',
    optionalVideoNeverReq: '可選影片獎勵 • 絕非強制',
    optionalVideo: '可選影片獎勵',
    requestingAd: '正在請求獎勵廣告...',
    coinsAdded: '已獲得 +100 星幣！',
    adSkippedHangar: '已略過廣告 — 可透過戰鬥賺取金幣。',
    adUnavailableHangar: '暫無可用廣告 — 繼續戰鬥賺取金幣！',
    sectorLabel: '星區 {n}',
    sectorBoss: '星區首領',
    bossIncoming: '星區 {n} 首領來襲',
    gamePaused: '遊戲暫停',
    resume: '繼續遊戲',
    restartSector: '重玩本星區',
    soundOn: '音效：開',
    soundOff: '音效：關',
    exitToMenu: '返回主選單',
    missionComplete: '任務完成',
    sectorCleared: '星區 {n} 通關',
    levelCompleteHint: '領取可選獎勵或直接進入下一星區',
    doubleCoins: '雙倍金幣 (+{n})',
    noCoinsToDouble: '無可翻倍金幣',
    bonusClaimed: '已領取雙倍獎勵',
    bonusAddedNext: '獎勵已發放！準備進入下一星區。',
    noAdBonus: '未領取廣告獎勵 — 隨時可繼續。',
    nextSector: '下一星區 ({n})',
    loadingNextSector: '正在載入下一星區...',
    hangarShort: '機庫',
    mainMenu: '主選單',
    shieldDepleted: '護盾耗盡',
    gameOverHint: '觀看影片復活或立即重新開始',
    reviveBtn: '復活 + 滿護盾',
    reviveSub: '第二次機會 • 原地繼續',
    adNotCompleted: '廣告未完成 — 可重玩或返回選單。',
    playAgain: '再玩一次',
    startingNewRun: '正在開始新一局...',
    simDoubleTitle: '星區 {n} 金幣翻倍 (+{c})',
    simSupplyTitle: '補給空投：+100 星幣',
    simReviveTitle: '第二次機會：滿護盾復活',
  },
};

export function resolveLocaleTag(rawTag: string): LocaleCode {
  const norm = rawTag.trim().toLowerCase();
  if (!norm) return 'en';

  if (norm.startsWith('zh')) {
    if (
      norm.includes('hant') ||
      norm.includes('tw') ||
      norm.includes('hk') ||
      norm.includes('mo')
    ) {
      return 'zh-Hant';
    }
    return 'zh-Hans';
  }

  const primary = norm.split('-')[0];
  switch (primary) {
    case 'es':
      return 'es';
    case 'pt':
      return 'pt';
    case 'fr':
      return 'fr';
    case 'de':
      return 'de';
    case 'hi':
      return 'hi';
    case 'ja':
      return 'ja';
    case 'ko':
      return 'ko';
    default:
      return 'en';
  }
}

class I18nService {
  private locale: LocaleCode = 'en';

  public async init(): Promise<LocaleCode> {
    try {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const override = new URLSearchParams(search).get('lang');
      if (override) {
        this.locale = resolveLocaleTag(override);
        return this.locale;
      }
    } catch {
      // Ignore query parse error
    }

    const raw = await ytPlayables.getLanguage();
    this.locale = resolveLocaleTag(raw);
    return this.locale;
  }

  public getLocale(): LocaleCode {
    return this.locale;
  }

  public getBadge(): string {
    return SUPPORTED_LOCALES.find((l) => l.code === this.locale)?.badge ?? 'EN';
  }

  public setLocale(code: LocaleCode): void {
    this.locale = code;
  }

  public cycleLocale(): LocaleCode {
    const idx = SUPPORTED_LOCALES.findIndex((l) => l.code === this.locale);
    const next = SUPPORTED_LOCALES[(idx + 1) % SUPPORTED_LOCALES.length];
    this.locale = next.code;
    return this.locale;
  }

  public t(
    key: keyof TranslationDict,
    vars?: Record<string, string | number>
  ): string {
    let text = TRANSLATIONS[this.locale][key] ?? EN[key];
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.replaceAll(`{${k}}`, String(v));
      }
    }
    return text;
  }
}

export const i18n = new I18nService();

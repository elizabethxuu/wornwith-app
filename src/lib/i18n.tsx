import { track } from "./analytics";
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

import { isLang, langFromPathname, localizedUrl, type Lang } from "./langUrl";

export type { Lang };

const STORAGE_KEY = "wornwith:lang";

// Every user-facing string in the app, keyed and translated. Data values
// that are proper nouns, measurements, or codes (place names, percentages,
// certification codes, DPP IDs) intentionally stay as-is across languages.
// That's normal for real product passports too (a GRS certificate doesn't
// get translated).
export const dict = {
  // Skeleton loader
  dpp_eyebrow: { en: "Digital Product Passport", fr: "Passeport Numérique Produit", pt: "Passaporte Digital do Produto" },
  verifying: { en: "Verifying passport…", fr: "Vérification du passeport…", pt: "A verificar passaporte…" },

  // Camera scan
  qr_scan_successful: { en: "QR scan successful", fr: "Scan QR réussi", pt: "Digitalização de QR concluída" },

  // Welcome
  archive_label: { en: "Archive", fr: "Archive", pt: "Arquivo" },
  archive_tagline: { en: "The Digital Archive", fr: "L'Archive Numérique", pt: "O Arquivo Digital" },
  enter_archive: { en: "Enter the Archive", fr: "Entrer dans l'archive", pt: "Entrar no arquivo" },
  welcome_by: {
    en: "By Elizabeth Xu",
    fr: "Par Elizabeth Xu",
    pt: "Por Elizabeth Xu",
  },
  welcome_tagline: {
    en: "A living record of this garment's materials, care, and journey.",
    fr: "Un registre vivant des matériaux, de l'entretien et du parcours de ce vêtement.",
    pt: "Um registo vivo dos materiais, do cuidado e do percurso desta peça.",
  },
  stat_recycled: { en: "recycled wool", fr: "laine recyclée", pt: "lã reciclada" },
  impact_illustrative_note: {
    en: "Estimated figures. They were not measured or independently verified.",
    fr: "Chiffres estimés. Ils n'ont pas été mesurés ni vérifiés de manière indépendante.",
    pt: "Números estimados. Não foram medidos nem verificados de forma independente.",
  },
  contents_title: {
    en: "Passport contents",
    fr: "Contenu du passeport",
    pt: "Conteúdo do passaporte",
  },
  contents_overview: {
    en: "Overview",
    fr: "Aperçu",
    pt: "Visão geral",
  },
  contents_journey: {
    en: "Journey",
    fr: "Parcours",
    pt: "Percurso",
  },
  contents_materials: {
    en: "Materials and Supply Chain",
    fr: "Matériaux et chaîne d'approvisionnement",
    pt: "Materiais e cadeia de suprimentos",
  },
  contents_care: {
    en: "Care",
    fr: "Entretien",
    pt: "Cuidado",
  },
  contents_environment: {
    en: "Environmental Performance",
    fr: "Performance environnementale",
    pt: "Desempenho ambiental",
  },
  contents_ownership: {
    en: "Ownership",
    fr: "Propriété",
    pt: "Propriedade",
  },
  contents_story: {
    en: "Story",
    fr: "Histoire",
    pt: "História",
  },
  contents_next_chapter: { en: "Next Chapter", fr: "Prochain Chapitre", pt: "Próximo Capítulo" },
  contents_wardrobe: { en: "Wardrobe", fr: "Garde-robe", pt: "Guarda-roupa" },
  footer_contact: { en: "Contact", fr: "Contact", pt: "Contacto" },
  contact_eyebrow: { en: "Contact", fr: "Contact", pt: "Contacto" },
  contact_title: { en: "Say hello", fr: "Écrivez-nous", pt: "Diga olá" },
  contact_subtitle: { en: "Questions, feedback, press or partnerships. Every message is read by Elizabeth.", fr: "Questions, retours, presse ou partenariats. Chaque message est lu par Elizabeth.", pt: "Perguntas, comentários, imprensa ou parcerias. Cada mensagem é lida pela Elizabeth." },
  contact_email_label: { en: "Email", fr: "E-mail", pt: "E-mail" },
  contact_write: { en: "Write an email", fr: "Écrire un e-mail", pt: "Escrever um e-mail" },
  contact_copy: { en: "Copy address", fr: "Copier l'adresse", pt: "Copiar endereço" },
  contact_copied: { en: "Copied", fr: "Copiée", pt: "Copiado" },
  contact_topics_title: { en: "Good reasons to write", fr: "De bonnes raisons d'écrire", pt: "Boas razões para escrever" },
  contact_topics_body: { en: "Testing the passport on a garment of your own, bringing Digital Product Passports to your brand, press and interviews, or simply telling us what you thought.", fr: "Tester le passeport sur l'un de vos vêtements, adopter les Passeports Numériques Produit pour votre marque, presse et interviews, ou simplement nous dire ce que vous en avez pensé.", pt: "Testar o passaporte numa peça sua, levar os Passaportes Digitais do Produto à sua marca, imprensa e entrevistas, ou simplesmente dizer-nos o que achou." },
  contents_share: {
    en: "Share this passport",
    fr: "Partager ce passeport",
    pt: "Partilhar este passaporte",
  },
  hero_what: {
    en: "A Digital Product Passport for clothes: what it’s made of, where it’s been, and how to keep it going.",
    fr: "Un passeport numérique pour les vêtements : de quoi ils sont faits, d’où ils viennent et comment les faire durer.",
    pt: "Um passaporte digital para roupas: de que são feitas, por onde passaram e como mantê-las por muito tempo.",
  },
  hero_caption: {
    en: "A winter morning along the river. The collar lifts against the wind, and the wool holds its quiet warmth. The city hurries by. She takes her time.",
    fr: "Un matin d'hiver le long du fleuve. Le col se relève contre le vent, et la laine garde sa chaleur discrète. La ville se hâte. Elle prend son temps.",
    pt: "Uma manhã de inverno junto ao rio. A gola se ergue contra o vento, e a lã guarda o seu calor discreto. A cidade corre. Ela leva o seu tempo.",
  },
  sound_on_label: { en: "Sound on", fr: "Son activé", pt: "Som ligado" },
  sound_off_label: { en: "Sound off", fr: "Son coupé", pt: "Som desligado" },
  sound_turn_on: { en: "Turn ambient sound on", fr: "Activer le son d'ambiance", pt: "Ligar o som ambiente" },
  sound_turn_off: { en: "Turn ambient sound off", fr: "Couper le son d'ambiance", pt: "Desligar o som ambiente" },
  sound_pause: { en: "Pause ambient sound", fr: "Mettre le son d'ambiance en pause", pt: "Pausar o som ambiente" },
  sound_play: { en: "Play ambient sound", fr: "Reprendre le son d'ambiance", pt: "Retomar o som ambiente" },
  hero_explore: { en: "Explore the journey", fr: "Découvrir le parcours", pt: "Explorar o percurso" },
  hero_details: { en: "Passport details", fr: "Détails du passeport", pt: "Detalhes do passaporte" },
  hero_menu: { en: "Menu", fr: "Menu", pt: "Menu" },
  tool_search: { en: "Search", fr: "Rechercher", pt: "Pesquisar" },
  tool_voice: { en: "Ask or speak", fr: "Demander ou parler", pt: "Perguntar ou falar" },
  tool_dark: { en: "Dark mode", fr: "Mode sombre", pt: "Modo escuro" },
  tool_light: { en: "Light mode", fr: "Mode clair", pt: "Modo claro" },
  tool_language: { en: "Language", fr: "Langue", pt: "Idioma" },
  tool_search_placeholder: { en: "Search the passport", fr: "Rechercher dans le passeport", pt: "Pesquisar no passaporte" },
  tool_search_none: { en: "Nothing found. Try another word.", fr: "Aucun résultat. Essayez un autre mot.", pt: "Nada encontrado. Tente outra palavra." },
  tool_search_wardrobe: { en: "In your wardrobe", fr: "Dans votre garde-robe", pt: "No seu guarda-roupa" },
  search_hint_materials: { en: "material wool recycled made in italy portugal certifications supply chain mill", fr: "matiere laine recyclee fabrique italie portugal certifications chaine approvisionnement", pt: "material la reciclada feito italia portugal certificacoes cadeia suprimentos" },
  search_hint_journey: { en: "journey map lifecycle where it came from farm new zealand", fr: "parcours carte cycle de vie origine ferme nouvelle zelande", pt: "percurso jornada mapa ciclo de vida origem quinta fazenda nova zelandia" },
  search_hint_care: { en: "care wash steam brush fold store repair", fr: "entretien laver vapeur brosser plier ranger reparer", pt: "cuidado lavar vapor escovar dobrar guardar reparar" },
  search_hint_environment: { en: "environment impact co2 water recyclability sustainability", fr: "environnement impact co2 eau recyclabilite durabilite", pt: "ambiente impacto co2 agua reciclabilidade sustentabilidade" },
  search_hint_story: { en: "story paris new zealand chapter", fr: "histoire paris nouvelle zelande chapitre", pt: "historia paris nova zelandia capitulo" },
  search_hint_ownership: { en: "ownership moment wear log save note voice", fr: "propriete moment porter enregistrer note voix", pt: "propriedade momento usar registar nota voz" },
  search_hint_wardrobe: { en: "wardrobe outfits today's edit ask listen", fr: "garde-robe tenues selection du jour demander ecouter", pt: "guarda-roupa looks selecao do dia perguntar ouvir" },
  search_hint_overview: { en: "overview passport coat cos details", fr: "apercu passeport manteau cos details", pt: "visao geral passaporte casaco cos detalhes" },
  hero_next: { en: "Next: Journey", fr: "Suivant : Parcours", pt: "Próximo: Percurso" },
  welcome_to: { en: "Welcome to", fr: "Bienvenue sur", pt: "Bem-vindo ao" },
  dpp_what_lead: {
    en: "A Digital Product Passport is your garment's record:",
    fr: "Un passeport numérique de produit est la fiche de votre vêtement :",
    pt: "Um passaporte digital de produto é o registo da sua peça:",
  },
  dpp_what_body: {
    en: "what it's made of, where it's been, and how to care for it, repair it or pass it on. The EU will require one for clothing in the coming years.",
    fr: "sa composition, son parcours, et comment l'entretenir, le réparer ou lui offrir une nouvelle vie. L'UE l'exigera pour les vêtements dans les années à venir.",
    pt: "do que é feita, por onde passou, e como cuidar dela, repará-la ou passá-la adiante. A UE vai exigi-lo para o vestuário nos próximos anos.",
  },
  what_is_this: { en: "What is this?", fr: "Qu'est-ce que c'est ?", pt: "O que é isto?" },
  dpp_explainer_short: {
    en: "Every garment sold in the EU will soon carry a Digital Product Passport. This is one designer's take on how it could feel.",
    fr: "Tout vêtement vendu dans l'UE portera bientôt un Passeport Numérique Produit. Voici la vision d'une créatrice de ce que cela pourrait être.",
    pt: "Toda peça vendida na UE terá em breve um Passaporte Digital do Produto. Esta é a visão de uma designer de como isso poderia ser.",
  },
  stamps_eyebrow: { en: "The last page", fr: "La dernière page", pt: "A última página" },
  stamps_page_title: { en: "Where it's been", fr: "Où il est allé", pt: "Por onde passou" },
  stamps_progress: { en: "{n} of {total} stamps collected", fr: "{n} tampons sur {total}", pt: "{n} de {total} carimbos" },
  stamps_complete: { en: "Passport complete. Every stop, stamped.", fr: "Passeport complet. Chaque étape, tamponnée.", pt: "Passaporte completo. Cada paragem, carimbada." },
  stamps_missing: { en: "Not yet", fr: "Pas encore", pt: "Ainda não" },
  stamps_how: { en: "Open each stop on the Journey to collect its stamp", fr: "Ouvrez chaque étape du parcours pour obtenir son tampon", pt: "Abra cada paragem do percurso para ganhar o carimbo" },
  stamps_secret: { en: "You found the last page.", fr: "Vous avez trouvé la dernière page.", pt: "Encontrou a última página." },
  stamps_end_mark: { en: "Turn the page", fr: "Tournez la page", pt: "Vire a página" },
  stamps_end_complete: { en: "Passport complete ✦", fr: "Passeport complet ✦", pt: "Passaporte completo ✦" },
  owner_stamps_eyebrow: { en: "Its life with you", fr: "Sa vie avec vous", pt: "A vida dele consigo" },
  owner_stamps_count: { en: "{n} stamped with you", fr: "{n} tamponnés avec vous", pt: "{n} carimbados consigo" },
  owner_stamps_empty_link: { en: "Start stamping your own", fr: "Commencez vos propres tampons", pt: "Comece os seus próprios carimbos" },
  owner_stamps_journey_link: { en: "Where it came from", fr: "D'où il vient", pt: "De onde veio" },
  owner_stamps_secret: { en: "Only you know this page is here.", fr: "Vous seul savez que cette page existe.", pt: "Só o próprio sabe que esta página existe." },
  owner_stamps_mark: { en: "Your stamps", fr: "Vos tampons", pt: "Os seus carimbos" },
  owner_stamps_title: { en: "Your stamps", fr: "Vos tampons", pt: "Os seus carimbos" },
  owner_stamps_sub: { en: "Where it has been with you. Add the places worth remembering.", fr: "Là où il vous a accompagné. Ajoutez les lieux qui comptent.", pt: "Por onde passou consigo. Acrescente os lugares que merecem ser lembrados." },
  owner_stamp_top: { en: "WORN WITH CARE", fr: "PORTÉ AVEC SOIN", pt: "USADO COM CUIDADO" },
  owner_stamp_add: { en: "Add a stamp", fr: "Ajouter", pt: "Adicionar" },
  owner_stamp_place: { en: "Where", fr: "Où", pt: "Onde" },
  owner_stamp_place_ph: { en: "Tromsø", fr: "Tromsø", pt: "Tromsø" },
  owner_stamp_when: { en: "When", fr: "Quand", pt: "Quando" },
  owner_stamp_note: { en: "A line (optional)", fr: "Un mot (facultatif)", pt: "Uma frase (opcional)" },
  owner_stamp_note_ph: { en: "Northern lights", fr: "Aurores boréales", pt: "Aurora boreal" },
  owner_stamp_submit: { en: "Stamp it", fr: "Tamponner", pt: "Carimbar" },
  owner_stamp_remove: { en: "Remove", fr: "Retirer", pt: "Remover" },
  owner_stamp_from: { en: "from {name}", fr: "de {name}", pt: "de {name}" },
  handover_title: { en: "A note for the next owner", fr: "Un mot pour la prochaine personne", pt: "Uma nota para quem vem a seguir" },
  handover_desc: { en: "Giving or selling the coat? Send its passport to the next owner, with a note and your stamps.", fr: "Vous donnez ou vendez le manteau ? Envoyez son passeport au prochain propriétaire, avec un mot et vos tampons.", pt: "Vai dar ou vender o casaco? Envie o passaporte ao próximo dono, com uma nota e os seus carimbos." },
  handover_action: { en: "Write a note", fr: "Écrire un mot", pt: "Escrever uma nota" },
  handover_name_ph: { en: "Your name (optional)", fr: "Votre nom (facultatif)", pt: "O seu nome (opcional)" },
  handover_note_ph: { en: "A note for whoever wears it next…", fr: "Un mot pour celle ou celui qui le portera…", pt: "Uma nota para quem usar depois…" },
  handover_include: { en: "Include my {n} stamps", fr: "Inclure mes {n} tampons", pt: "Incluir meus {n} carimbos" },
  handover_privacy: { en: "Your note and stamps travel inside the link itself. Anyone with the link can read them.", fr: "Votre mot et vos tampons voyagent dans le lien lui-même. Toute personne ayant le lien peut les lire.", pt: "O nota e os carimbos vão dentro do próprio link. Quem tiver o link pode lê-los." },
  handover_submit: { en: "Send the passport", fr: "Envoyer le passeport", pt: "Enviar o passaporte" },
  handover_link_label: { en: "Your handover link", fr: "Votre lien de transmission", pt: "O seu link de entrega" },
  handover_share_title: { en: "This coat is yours now", fr: "Ce manteau est à vous", pt: "Este casaco agora é seu" },
  handover_share_text: { en: "Its passport, and a note from me.", fr: "Son passeport, et un mot de ma part.", pt: "O passaporte dele, e uma nota minha." },
  handover_someone: { en: "A previous owner", fr: "Un ancien propriétaire", pt: "Um dono anterior" },
  handover_chapter: { en: "Chapter {n}", fr: "Chapitre {n}", pt: "Capítulo {n}" },
  handover_welcome_title: { en: "This coat is yours now.", fr: "Ce manteau est à vous.", pt: "Este casaco agora é seu." },
  handover_welcome_sub: { en: "{name} passed it on, along with its passport.", fr: "{name} vous l'a transmis, avec son passeport.", pt: "{name} passou adiante, juntamente com o passaporte." },
  handover_stamps: { en: "It arrives with {n} stamps from its last life.", fr: "Il arrive avec {n} tampons de sa vie d'avant.", pt: "Ele chega com {n} carimbos da vida anterior." },
  handover_stamps_one: { en: "It arrives with one stamp from its last life.", fr: "Il arrive avec un tampon de sa vie d'avant.", pt: "Ele chega com um carimbo da vida anterior." },
  handover_begin: { en: "Begin my chapter", fr: "Commencer mon chapitre", pt: "Começar meu capítulo" },
  handover_later: { en: "Not now", fr: "Plus tard", pt: "Agora não" },
  stamps_title: { en: "Where it's been", fr: "Où il est allé", pt: "Por onde passou" },
  stamps_hint: { en: "Tap a stamp to find it on the map", fr: "Touchez un tampon pour le retrouver sur la carte", pt: "Toque num carimbo para vê-lo no mapa" },
  stamp_grown: { en: "WOOL GROWN", fr: "LAINE", pt: "LÃ" },
  stamp_spun: { en: "SPUN & WOVEN", fr: "FILÉ & TISSÉ", pt: "FIAÇÃO" },
  stamp_sewn: { en: "CUT & SEWN", fr: "CONFECTION", pt: "CONFECÇÃO" },
  stamp_arrived: { en: "ARRIVED", fr: "ARRIVÉ", pt: "CHEGOU" },
  dpp_explainer: {
    en: "A Digital Product Passport is a record every garment sold in the EU will be required to carry by 2028–2030, where it was made, what it's made of, and how to care for it. This is one designer's take on what that moment could actually feel like.",
    fr: "Un Passeport Numérique Produit est un enregistrement que chaque vêtement vendu dans l'UE devra porter d'ici 2028–2030, où il a été fabriqué, de quoi il est fait, et comment en prendre soin. Voici la vision d'une créatrice de ce moment.",
    pt: "Um Passaporte Digital do Produto é um registo que toda peça de roupa vendida na UE deverá ter até 2028–2030, onde foi feita, do que é feita e como cuidar dela. Esta é a visão de uma designer sobre como esse momento poderia ser.",
  },
  verified_passport: { en: "Digital Passport", fr: "Passeport numérique", pt: "Passaporte digital" },
  show_on_map: { en: "show on map", fr: "voir sur la carte", pt: "ver no mapa" },
  espr_badge_caption: { en: "About the pilot", fr: "Le pilote", pt: "Sobre o piloto" },
  // ESPR is the EU regulation, not a body that verifies anything, and the
  // textile passport rules aren't in force yet: say ready, not verified.
  espr_verification_label: { en: "EU DPP Pilot", fr: "Pilote DPP UE", pt: "Piloto DPP UE" },
  espr_row_label: { en: "Regulation", fr: "Réglementation", pt: "Regulamentação" },
  espr_row_value: { en: "EU ESPR (2024/1781)", fr: "ESPR UE (2024/1781)", pt: "ESPR UE (2024/1781)" },
  stored_ledger: { en: "Stored on secure digital ledger", fr: "Stocké sur un registre numérique sécurisé", pt: "Armazenado em registo digital seguro" },
  passport_id_label: { en: "Passport ID", fr: "ID du Passeport", pt: "ID do Passaporte" },
  display_code_label: { en: "Display code", fr: "Code d'affichage", pt: "Código de exibição" },
  eu_regulated: { en: "Under EU ESPR (2024/1781) · textile rules expected 2027", fr: "Relève de l'ESPR UE (2024/1781) · règles textiles attendues en 2027", pt: "Abrangido pelo ESPR UE (2024/1781) · regras têxteis previstas para 2027" },
  tap_pin_hint: {
    en: "Tap a stop to learn more · pinch to zoom",
    fr: "Touchez une étape pour en savoir plus · pincez pour zoomer",
    pt: "Toque numa etapa para saber mais · afaste os dedos para ampliar",
  },
  rws_explainer: {
    en: "Responsible Wool Standard: an independent certification verifying the wool came from farms that meet strict animal welfare and land management requirements.",
    fr: "Norme de Laine Responsable (RWS) : une certification indépendante garantissant que la laine provient de fermes respectant des exigences strictes en matière de bien-être animal et de gestion des terres.",
    pt: "Padrão de Lã Responsável (RWS): uma certificação independente que garante que a lã veio de quintas que atendem a rigorosos requisitos de bem-estar animal e gestão da terra.",
  },
  stop_blurb_nz: {
    en: "Where the coat's story begins: wool sheared from sheep raised on open pasture.",
    fr: "Là où l'histoire du manteau commence : laine tondue sur des moutons élevés en plein pâturage.",
    pt: "Onde a história do casaco começa: lã tosquiada de ovelhas criadas em pastagens abertas.",
  },
  stop_blurb_italy: {
    en: "Raw wool is cleaned, spun into yarn, and woven into cloth by third-generation millers.",
    fr: "La laine brute est nettoyée, filée puis tissée par des artisans de troisième génération.",
    pt: "A lã bruta é limpa, fiada e tecida por fiandeiros de terceira geração.",
  },
  stop_blurb_portugal: {
    en: "Skilled hands cut and construct each panel, the same ateliers COS has worked with for years.",
    fr: "Des mains expertes coupent et assemblent chaque panneau, les mêmes ateliers depuis des années.",
    pt: "Mãos habilidosas cortam e montam cada painel, os mesmos ateliês há anos.",
  },
  stop_blurb_paris: {
    en: "The coat's most recent chapter, wherever you are, right now, wearing it.",
    fr: "Le dernier chapitre du manteau, où que vous soyez, en ce moment, en le portant.",
    pt: "O capítulo mais recente do casaco, onde quer que esteja, agora, a usá-lo.",
  },
  viewed_times: { en: "This passport has been viewed", fr: "Ce passeport a été consulté", pt: "Este passaporte foi visualizado" },
  every_place_note: { en: "Every place adds to its story.", fr: "Chaque lieu enrichit son histoire.", pt: "Cada lugar acrescenta à sua história." },
  times_suffix: { en: "times", fr: "fois", pt: "vezes" },

  // Product overview
  dpp_verified: { en: "Digital Passport", fr: "Passeport numérique", pt: "Passaporte digital" },
  wool_jacket: { en: "Wool Jacket", fr: "Veste en Laine", pt: "Casaco de Lã" },
  tagline_coat: {
    en: "Considered materials, timeless style",
    fr: "Matériaux choisis avec soin, style intemporel",
    pt: "Materiais cuidadosamente escolhidos, estilo atemporal",
  },

  product_editorial_label: { en: "Crafted to Last", fr: "Conçu pour Durer", pt: "Feito para Durar" },
  product_editorial_headline: {
    en: "This coat was designed to become part of your life, not just your wardrobe.",
    fr: "Ce manteau a été conçu pour faire partie de votre vie, pas seulement de votre garde-robe.",
    pt: "Este casaco foi feito para fazer parte da sua vida, não apenas do seu guarda-roupa.",
  },
  product_editorial_copy_1: {
    en: "A timeless wool silhouette made from 70% recycled fibres,",
    fr: "Une silhouette intemporelle en laine composée à 70% de fibres recyclées,",
    pt: "Uma silhueta atemporal em lã feita com 70% de fibras recicladas,",
  },
  product_editorial_copy_2: {
    en: "crafted in Portugal using Italian-spun wool,",
    fr: "confectionnée au Portugal à partir de laine filée en Italie,",
    pt: "confeccionada em Portugal com lã fiada na Itália,",
  },
  product_editorial_copy_3: {
    en: "and designed to be repaired rather than replaced.",
    fr: "conçue pour être réparée plutôt que remplacée.",
    pt: "feita para ser reparada em vez de substituída.",
  },
  product_editorial_cta: { en: "Explore its journey", fr: "Découvrir son parcours", pt: "Explorar o seu percurso" },
  spec_made_of: { en: "Made of", fr: "Matière", pt: "Material" },
  spec_lasts: { en: "Lasts", fr: "Durée de vie", pt: "Dura" },
  spec_repair: { en: "Easy to repair", fr: "Facile à réparer", pt: "Fácil de reparar" },
  spec_repair_value: { en: "8.5 out of 10", fr: "8,5 sur 10", pt: "8,5 em 10" },
  spec_certified: { en: "Certified", fr: "Certifié", pt: "Certificado" },
  spec_cert_rws: { en: "Responsible Wool", fr: "Laine responsable", pt: "Lã responsável" },
  spec_cert_grs: { en: "Global Recycled", fr: "Recyclé certifié", pt: "Reciclado certificado" },
  spec_follows: { en: "Follows", fr: "Conforme à", pt: "Segue" },
  spec_espr_value: { en: "EU ecodesign rules", fr: "Règles d'écoconception de l'UE", pt: "Regras de ecodesign da UE" },
  spec_yours_since: { en: "Yours since", fr: "À vous depuis", pt: "É seu desde" },
  spec_worn: { en: "Worn", fr: "Porté", pt: "Usado" },
  spec_worn_value: { en: "{n} times", fr: "{n} fois", pt: "{n} vezes" },
  material: { en: "Material", fr: "Matériau", pt: "Material" },
  made_in: { en: "Made in", fr: "Fabriqué en", pt: "Fabricado em" },
  certified: {
    en: "Certifications",
    fr: "Certifications",
    pt: "Certificações",
  },
  lifespan: { en: "Lifespan", fr: "Durée de vie", pt: "Vida útil" },
  opens_new_tab: { en: "opens in a new tab", fr: "s'ouvre dans un nouvel onglet", pt: "abre num novo separador" },
  repairability: { en: "Repairability", fr: "Réparabilité", pt: "Reparabilidade" },
  material_value: { en: "70% recycled wool", fr: "70% de laine recyclée", pt: "70% de lã reciclada" },
  product_name_l1: { en: "COS Black Wool", fr: "Manteau en Laine Noire", pt: "Casaco de Lã Preta" },
  product_name_l2: { en: "Funnel-Neck Coat", fr: "à Col Cheminée COS", pt: "com Gola Funil COS" },
  made_in_value: { en: "Italy & Portugal", fr: "Italie et Portugal", pt: "Itália e Portugal" },
  wears_5: { en: "5 wears", fr: "5 usages", pt: "5 usos" },
  wears_30: { en: "30 wears", fr: "30 usages", pt: "30 usos" },
  wears_100: { en: "100 wears", fr: "100 usages", pt: "100 usos" },
  impact_per_wear: { en: "Impact per wear", fr: "Impact par port", pt: "Impacto por uso" },
  atelier_title: { en: "The Atelier", fr: "L'Atelier", pt: "O Ateliê" },
  atelier_intro: {
    en: "Care is less about maintenance and more about preserving the shape, texture and character of a garment over time.",
    fr: "L'entretien est moins une question de maintenance que de préservation de la forme, de la texture et du caractère d'un vêtement au fil du temps.",
    pt: "Cuidar é menos sobre manutenção e mais sobre preservar a forma, a textura e o caráter de uma peça ao longo do tempo.",
  },
  impact_high: { en: "High", fr: "Élevé", pt: "Alto" },
  impact_opt: { en: "Opt.", fr: "Opt.", pt: "Ideal" },
  impact_low: { en: "Low", fr: "Faible", pt: "Baixo" },
  place_italy: { en: "Italy", fr: "Italie", pt: "Itália" },
  place_portugal: { en: "Portugal", fr: "Portugal", pt: "Portugal" },
  place_paris: { en: "Paris", fr: "Paris", pt: "Paris" },
  place_france: { en: "France", fr: "France", pt: "França" },
  place_nz: { en: "NZ", fr: "NZ", pt: "NZ" },
  place_full_nz: { en: "Canterbury Plains, NZ", fr: "Canterbury Plains, NZ", pt: "Canterbury Plains, NZ" },
  place_full_nz_short: { en: "Canterbury Plains", fr: "Canterbury Plains", pt: "Canterbury Plains" },
  place_full_italy: { en: "Biella, Italy", fr: "Biella, Italie", pt: "Biella, Itália" },
  place_full_portugal: { en: "Porto, Portugal", fr: "Porto, Portugal", pt: "Porto, Portugal" },
  place_full_paris: { en: "Paris, France", fr: "Paris, France", pt: "Paris, França" },
  your_garment: { en: "Your Garment", fr: "Votre Vêtement", pt: "A sua Peça" },
  owned_since: { en: "Owned since", fr: "Possédé depuis", pt: "Adquirido em" },
  owned_since_date: { en: "2 April 2026", fr: "2 avril 2026", pt: "2 de abril de 2026" },
  times_worn: { en: "Times worn", fr: "Fois porté", pt: "Vezes usado" },
  condition: { en: "Condition", fr: "État", pt: "Condição" },
  excellent: { en: "Excellent", fr: "Excellent", pt: "Excelente" },
  lifespan_value: { en: "8–10 years", fr: "8 à 10 ans", pt: "8–10 anos" },
  verified_date_value: { en: "5 April 2026", fr: "5 avril 2026", pt: "5 de abril de 2026" },
  story_date_value: { en: "5 April 2026", fr: "5 avril 2026", pt: "5 de abril de 2026" },
  blockchain_word: { en: "on Base", fr: "sur Base", pt: "na Base" },
  product_hero_alt: { en: "Black wool funnel-neck coat.", fr: "Manteau en laine noire à col cheminée.", pt: "Casaco de lã preta com gola funil." },

  // Product lifecycle
  lifecycle_eyebrow: { en: "Product Lifecycle", fr: "Cycle de Vie du Produit", pt: "Ciclo de Vida do Produto" },
  where_from: { en: "Where did it come from?", fr: "D'où vient-il ?", pt: "De onde ele veio?" },
  km_traveled: { en: "21,400 km from farm to your hands", fr: "21 400 km de la ferme à vos mains", pt: "21 400 km da quinta até às suas mãos" },
  more_details: { en: "More details", fr: "Plus de détails", pt: "Mais detalhes" },
  by_sea: { en: "by sea", fr: "par mer", pt: "por mar" },
  wool_farming: { en: "Wool Farming", fr: "Élevage de Laine", pt: "Criação de Lã" },
  spinning_weaving: { en: "Spinning & Weaving", fr: "Filature et Tissage", pt: "Fiação e Tecelagem" },
  cutting_construction: { en: "Cutting & Construction", fr: "Coupe et Confection", pt: "Corte e Confecção" },
  with_you_now: { en: "With you now", fr: "Avec vous maintenant", pt: "Consigo agora" },

  // Supply chain
  supply_chain: { en: "Supply Chain", fr: "Chaîne d'Approvisionnement", pt: "Cadeia de Suprimentos" },
  who_made_it: { en: "Who made it?", fr: "Qui l'a fabriqué ?", pt: "Quem fez isso?" },
  supply_chain_supporting_line: {
    en: "Every hand this coat passed through before it reached yours.",
    fr: "Chaque main par laquelle ce manteau est passé avant de vous parvenir.",
    pt: "Cada mão por onde este casaco passou antes de chegar até si.",
  },
  wool_farm: { en: "Wool Farm", fr: "Ferme de Laine", pt: "Quinta de Lã" },
  milling: { en: "Milling", fr: "Filature", pt: "Fiação" },
  ship: { en: "Ship", fr: "Expédition", pt: "Envio" },
  retail: { en: "Retail", fr: "Vente au Détail", pt: "Varejo" },
  countries: { en: "Countries", fr: "Pays", pt: "Países" },
  traveled: { en: "traveled", fr: "parcourus", pt: "percorridos" },
  verified: {
    en: "Example",
    fr: "Exemple",
    pt: "Exemplo",
  },
  ai_reflection_label: {
    en: "An AI interpretation of what you wrote. Not a verified fact about this garment.",
    fr: "Une interprétation par IA de ce que vous avez écrit. Pas un fait vérifié sur ce vêtement.",
    pt: "Uma interpretação por IA do que escreveu. Não é um facto verificado sobre esta peça.",
  },
  status_verified: { en: "Verified", fr: "Vérifié", pt: "Verificado" },
  status_manufacturer: { en: "Manufacturer-declared", fr: "Déclaré par le fabricant", pt: "Declarado pelo fabricante" },
  status_owner: { en: "Owner-provided", fr: "Fourni par le propriétaire", pt: "Fornecido pelo proprietário" },
  status_estimated: { en: "Estimated", fr: "Estimé", pt: "Estimado" },
  status_pending: { en: "Awaiting check", fr: "En attente", pt: "Em verificação" },
  status_unavailable: { en: "Not yet shared", fr: "Pas encore partagé", pt: "Ainda não partilhado" },
  audit_source_note: {
    en: "Cited reference BV-2025-09871 (Bureau Veritas) has not been checked against a source document. Evidence needed: the audit report or a certificate that can be confirmed with the issuer.",
    fr: "La référence citée BV-2025-09871 (Bureau Veritas) n'a pas été vérifiée par rapport à un document source. Preuve nécessaire : le rapport d'audit ou un certificat confirmable auprès de l'émetteur.",
    pt: "A referência citada BV-2025-09871 (Bureau Veritas) não foi conferida com um documento de origem. Evidência necessária: o relatório de auditoria ou um certificado que possa ser confirmado com o emissor.",
  },
  chemical_source_note: {
    en: "No restricted-substance test report is attached to this record. Evidence needed: a laboratory report or a manufacturer declaration of conformity.",
    fr: "Aucun rapport d'essai sur les substances restreintes n'est joint à ce dossier. Preuve nécessaire : un rapport de laboratoire ou une déclaration de conformité du fabricant.",
    pt: "Nenhum relatório de ensaio de substâncias restritas está anexado a este registo. Evidência necessária: um relatório laboratorial ou uma declaração de conformidade do fabricante.",
  },
  reach_info: { en: "REACH: restricted-substance status", fr: "REACH : statut des substances restreintes", pt: "REACH: estado de substâncias restritas" },
  reach_info_value: { en: "No test report on file", fr: "Aucun rapport d'essai au dossier", pt: "Nenhum relatório de ensaio registado" },
  ethical_audit: { en: "Ethical Audit", fr: "Audit Éthique", pt: "Auditoria Ética" },
  fair_wages: { en: "Fair wages", fr: "Salaires équitables", pt: "Salários justos" },
  health_safety: { en: "Health & safety", fr: "Santé et sécurité", pt: "Saúde e segurança" },
  no_forced_labour: { en: "No forced labour", fr: "Pas de travail forcé", pt: "Sem trabalho forçado" },
  passed: { en: "Passed", fr: "Réussi", pt: "Aprovado" },
  grade_a: { en: "Grade A", fr: "Note A", pt: "Nota A" },
  audited_by: { en: "Audited by Bureau Veritas · Cert #BV-2025-09871", fr: "Audité par Bureau Veritas · Cert n°BV-2025-09871", pt: "Auditado pela Bureau Veritas · Cert #BV-2025-09871" },
  audit_disclosure: {
    en: "Worn With Care does not audit or certify garments. Each claim shows where it comes from.",
    fr: "Worn With Care n'audite ni ne certifie les vêtements. Chaque affirmation indique son origine.",
    pt: "A Worn With Care não audita nem certifica peças. Cada afirmação mostra a sua origem.",
  },
  chemical_compliance: { en: "Chemical Compliance", fr: "Conformité Chimique", pt: "Conformidade Química" },
  reach_compliant: { en: "REACH Compliant · No restricted substances detected", fr: "Conforme REACH · Aucune substance restreinte détectée", pt: "Conforme REACH · Nenhuma substância restrita detectada" },
  economic_operator: { en: "Economic Operator", fr: "Opérateur Économique", pt: "Operador Econômico" },
  economic_operator_value: {
    en: "To be confirmed by the brand",
    fr: "À confirmer par la marque",
    pt: "A confirmar pela marca",
  },
  economic_operator_note: {
    en: "The legal entity responsible for this product's compliance under EU regulation. The brand provides it when it publishes its passports.",
    fr: "L'entité juridique responsable de la conformité de ce produit selon la réglementation de l'UE. La marque la fournit lorsqu'elle publie ses passeports.",
    pt: "A entidade legal responsável pela conformidade deste produto segundo a regulamentação da UE. A marca indica-a quando publica os seus passaportes.",
  },

  // Care guide
  designed_years: { en: "Designed for years, not seasons.", fr: "Conçu pour des années, pas des saisons.", pt: "Feito para durar anos, não estações." },
  care: { en: "Care", fr: "Entretien", pt: "Cuidado" },
  care_supporting_line: {
    en: "The small choices that keep it in rotation longer.",
    fr: "Les petits gestes qui le gardent en rotation plus longtemps.",
    pt: "As pequenas escolhas que o mantêm em uso por mais tempo.",
  },




  ritual_hand_washing_title: { en: "Hand Washing", fr: "Lavage à la Main", pt: "Lavagem à Mão" },
  ritual_hand_washing_line1: { en: "Cool water only", fr: "Eau froide uniquement", pt: "Somente água fria" },
  ritual_hand_washing_line2: { en: "30°C maximum", fr: "30°C maximum", pt: "30°C no máximo" },

  ritual_steaming_title: { en: "Steam", fr: "Vapeur", pt: "Vapor" },
  ritual_steaming_line1: { en: "Steam rather than iron.", fr: "Vapeur plutôt que fer à repasser.", pt: "Vapor em vez de ferro de passar." },

  ritual_brushing_title: { en: "Brush", fr: "Brosser", pt: "Escovar" },
  ritual_brushing_line1: { en: "Brush gently after wear.", fr: "Brosser doucement après le port.", pt: "Escovar suavemente após o uso." },

  ritual_folding_title: { en: "Fold", fr: "Plier", pt: "Dobrar" },
  ritual_folding_line1: { en: "Fold instead of hanging.", fr: "Plier plutôt que suspendre.", pt: "Dobrar em vez de pendurar." },

  ritual_storage_title: { en: "Store", fr: "Ranger", pt: "Guardar" },
  ritual_storage_line1: { en: "Store in breathable cotton.", fr: "Ranger dans du coton respirant.", pt: "Guardar em algodão respirável." },

  ritual_repair_title: { en: "Repair", fr: "Réparer", pt: "Reparar" },
  ritual_repair_line1: { en: "Repair loose stitches early.", fr: "Réparer les coutures lâches tôt.", pt: "Reparar costuras soltas cedo." },

  tool_scan: { en: "Scan a tag", fr: "Scanner une étiquette", pt: "Digitalizar etiqueta" },
  rem_title: { en: "Care reminders", fr: "Rappels d'entretien", pt: "Lembretes de cuidado" },
  rem_sub: { en: "A gentle nudge for the moments that keep it in use longer.", fr: "Un léger rappel pour les gestes qui le font durer plus longtemps.", pt: "Um lembrete suave para os gestos que o fazem durar mais." },
  rem_brush_title: { en: "Brush your coat", fr: "Brossez votre manteau", pt: "Escove o seu casaco" },
  rem_brush_body: { en: "A few gentle strokes lift the dust and keep the wool looking new.", fr: "Quelques coups de brosse légers enlèvent la poussière et gardent la laine comme neuve.", pt: "Algumas escovadelas suaves tiram o pó e mantêm a lã como nova." },
  rem_brush_when: { en: "Saturdays, 9 am", fr: "Le samedi, 9 h", pt: "Aos sábados, 9h" },
  rem_steam_title: { en: "Steam to refresh", fr: "Vapeur pour rafraîchir", pt: "Vapor para refrescar" },
  rem_steam_body: { en: "Steam rather than iron, and let it air before you hang it.", fr: "La vapeur plutôt que le fer, puis laissez-le s'aérer avant de le suspendre.", pt: "Vapor em vez de ferro, e deixe arejar antes de pendurar." },
  rem_steam_when: { en: "1st of each month", fr: "Le 1er de chaque mois", pt: "Dia 1 de cada mês" },
  rem_store_title: { en: "Store it for summer", fr: "Rangez-le pour l'été", pt: "Guarde-o para o verão" },
  rem_store_body: { en: "Brush, fold, and store it in breathable cotton until autumn.", fr: "Brossez, pliez et rangez-le dans du coton respirant jusqu'à l'automne.", pt: "Escove, dobre e guarde em algodão respirável até ao outono." },
  rem_store_when: { en: "15 April", fr: "15 avril", pt: "15 de abril" },
  rem_return_title: { en: "Bring it back for autumn", fr: "Ressortez-le pour l'automne", pt: "Volte a usá-lo no outono" },
  rem_return_body: { en: "Air it out, check the stitches, and it's ready for the season.", fr: "Aérez-le, vérifiez les coutures, et il est prêt pour la saison.", pt: "Areje-o, verifique as costuras, e está pronto para a estação." },
  rem_return_when: { en: "1 October", fr: "1er octobre", pt: "1 de outubro" },
  rem_add_calendar: { en: "Add to my calendar", fr: "Ajouter à mon calendrier", pt: "Adicionar ao meu calendário" },
  rem_calendar_note: { en: "Open the downloaded file to add the four reminders to your calendar.", fr: "Ouvrez le fichier téléchargé pour ajouter les quatre rappels à votre calendrier.", pt: "Abra o ficheiro transferido para adicionar os quatro lembretes ao seu calendário." },
  // The story card: an image of the coat's life, sized for Instagram Stories.
  // Apple Wallet
  care_philosophy_title: { en: "Care Philosophy", fr: "Philosophie d'Entretien", pt: "Filosofia de Cuidado" },
  care_philosophy_line1: { en: "Designed to be repaired.", fr: "Conçu pour être réparé.", pt: "Feito para ser reparado." },
  care_philosophy_line2: { en: "Designed to be worn.", fr: "Conçu pour être porté.", pt: "Feito para ser usado." },
  care_philosophy_line3: { en: "Designed to stay with you.", fr: "Conçu pour rester avec vous.", pt: "Feito para ficar consigo." },
  care_philosophy_maintenance_label: { en: "Estimated next maintenance", fr: "Prochain entretien estimé", pt: "Próxima manutenção estimada" },
  care_philosophy_wears_remaining: { en: "After approximately {n} more wears.", fr: "Après environ {n} ports supplémentaires.", pt: "Após aproximadamente mais {n} usos." },
  care_philosophy_quote: {
    en: "The garments we keep are the ones we care for.",
    fr: "Les vêtements que l'on garde sont ceux dont on prend soin.",
    pt: "As roupas que guardamos são as que cuidamos.",
  },




  // Sustainability
  sustainability: { en: "Sustainability", fr: "Durabilité", pt: "Sustentabilidade" },
  impact_metrics: { en: "Impact Metrics", fr: "Indicateurs d'Impact", pt: "Métricas de Impacto" },
  vs_avg: { en: "vs 12.1kg avg (similar coats)", fr: "vs 12,1kg moy. (manteaux similaires)", pt: "vs 12,1kg méd. (casacos similares)" },
  recycled_water: { en: "recycled water", fr: "eau recyclée", pt: "água reciclada" },
  recyclability: { en: "Recyclability", fr: "Recyclabilité", pt: "Reciclabilidade" },
  renewable_energy: { en: "Renewable energy", fr: "Énergie renouvelable", pt: "Energia renovável" },
  ethical_sourcing: { en: "Ethical sourcing", fr: "Approvisionnement éthique", pt: "Fornecimento ético" },
  co2_saved: { en: "CO₂ saved", fr: "CO₂ économisé", pt: "CO₂ poupado" },
  water_saved: { en: "water saved", fr: "eau économisée", pt: "água poupada" },
  top_10: { en: "of brands, est.", fr: "des marques, est.", pt: "das marcas, est." },
  env_performance_title: { en: "Environmental Performance", fr: "Performance Environnementale", pt: "Desempenho Ambiental" },
  env_performance_body: {
    en: "The figures a brand would report here, shown as illustrative estimates for this prototype. None of them has been measured or certified.",
    fr: "Les chiffres qu'une marque indiquerait ici, présentés comme des estimations illustratives pour ce prototype. Aucun n'a été mesuré ni certifié.",
    pt: "Os números que uma marca indicaria aqui, apresentados como estimativas ilustrativas para este protótipo. Nenhum foi medido nem certificado.",
  },

  env_metric_carbon: { en: "lower carbon footprint", fr: "d'empreinte carbone en moins", pt: "menos de pegada de carbono" },
  env_metric_carbon_value: { en: "30%", fr: "30%", pt: "30%" },
  env_metric_recyclable: { en: "recyclable material composition", fr: "de composition en matériaux recyclables", pt: "de composição em materiais recicláveis" },
  env_metric_recyclable_value: { en: "92%", fr: "92%", pt: "92%" },
  env_metric_renewable: { en: "renewable energy across all manufacturing stages", fr: "d'énergie renouvelable sur toutes les étapes de fabrication", pt: "de energia renovável em todas as etapas de fabrico" },
  env_metric_renewable_value: { en: "78%", fr: "78%", pt: "78%" },
  env_metric_sourced: { en: "responsibly sourced wool fibres", fr: "de fibres de laine issues de sources responsables", pt: "de fibras de lã de origem responsável" },
  env_metric_sourced_value: { en: "100%", fr: "100%", pt: "100%" },
  env_metric_water: { en: "water conserved during production", fr: "d'eau préservée pendant la production", pt: "de água preservada durante a produção" },
  env_metric_water_value: { en: "2,400 L", fr: "2 400 L", pt: "2 400 L" },
  env_metric_service: { en: "projected service life", fr: "de durée de vie projetée", pt: "de vida útil prevista" },
  env_metric_service_value: { en: "8–10 years", fr: "8 à 10 ans", pt: "8–10 anos" },
  impact_supporting_line: {
    en: "What this coat actually costs the planet, and what it saves.",
    fr: "Ce que ce manteau coûte réellement à la planète, et ce qu'il permet d'économiser.",
    pt: "O que este casaco custa realmente ao planeta, e o que poupa.",
  },
  section_passport: { en: "Passport", fr: "Passeport", pt: "Passaporte" },
  section_product: { en: "Product", fr: "Produit", pt: "Produto" },
  section_journey: { en: "Journey", fr: "Parcours", pt: "Percurso" },
  section_care: { en: "Care", fr: "Entretien", pt: "Cuidado" },
  section_impact: { en: "Impact", fr: "Impact", pt: "Impacto" },
  section_ownership: { en: "Ownership", fr: "Propriété", pt: "Propriedade" },
  section_next_chapter: { en: "Next Chapter", fr: "Prochain Chapitre", pt: "Próximo Capítulo" },
  section_story: { en: "Story", fr: "Histoire", pt: "História" },
  section_wardrobe: { en: "Wardrobe", fr: "Garde-robe", pt: "Guarda-roupa" },
  chapter_materials: { en: "Materials", fr: "Matériaux", pt: "Materiais" },
  chapter_environment: { en: "Environment", fr: "Environnement", pt: "Ambiente" },
  section_end: { en: "End", fr: "Fin", pt: "Fim" },

  wool_farming_card_title: { en: "About this wool farm", fr: "À propos de cette ferme", pt: "Sobre esta quinta de lã" },
  wool_farming_cert_label: {
    en: "Certification (example)",
    fr: "Certification (exemple)",
    pt: "Certificação (exemplo)",
  },
  wool_farming_cert_value: { en: "Responsible Wool Standard", fr: "Norme de Laine Responsable", pt: "Padrão de Lã Responsável" },
  wool_farming_region_label: { en: "Region", fr: "Région", pt: "Região" },
  wool_farming_region_value: { en: "Canterbury Plains, New Zealand", fr: "Canterbury Plains, Nouvelle-Zélande", pt: "Canterbury Plains, Nova Zelândia" },
  wool_farming_climate_label: { en: "Climate", fr: "Climat", pt: "Clima" },
  wool_farming_climate_value: { en: "Temperate, ideal for merino", fr: "Tempéré, idéal pour le mérinos", pt: "Temperado, ideal para merino" },
  wool_farming_season_label: { en: "Shearing season", fr: "Saison de tonte", pt: "Temporada de tosquia" },
  wool_farming_season_value: { en: "Spring (Sept–Nov)", fr: "Printemps (sept.–nov.)", pt: "Primavera (set.–nov.)" },

  manufacturing_card_title: { en: "About this mill", fr: "À propos de cette filature", pt: "Sobre esta fábrica" },
  manufacturing_mill_label: { en: "Mill", fr: "Filature", pt: "Fábrica" },
  manufacturing_mill_value: { en: "Biella Wool Mill", fr: "Filature de Biella", pt: "Fábrica de Biella" },
  manufacturing_family_label: { en: "Family owned", fr: "Entreprise familiale", pt: "Empresa familiar" },
  manufacturing_family_value: { en: "Yes, 3rd generation", fr: "Oui, 3e génération", pt: "Sim, 3ª geração" },
  manufacturing_since_label: { en: "Operating since", fr: "En activité depuis", pt: "Em operação desde" },
  manufacturing_since_value: { en: "1938", fr: "1938", pt: "1938" },
  manufacturing_renewable_label: { en: "Renewable energy at the mill", fr: "Énergie renouvelable à la filature", pt: "Energia renovável na fiação" },
  manufacturing_renewable_value: { en: "65%", fr: "65%", pt: "65%" },

  learn_wool_farm: { en: "Learn about the wool farm", fr: "Découvrir la ferme de laine", pt: "Conhecer a quinta de lã" },
  view_this_chapter: { en: "View this chapter", fr: "Voir ce chapitre", pt: "Ver este capítulo" },

  atelier_card_title: { en: "About this atelier", fr: "À propos de cet atelier", pt: "Sobre este ateliê" },
  atelier_name_label: { en: "Atelier", fr: "Atelier", pt: "Ateliê" },
  atelier_name_value: { en: "Porto Atelier", fr: "Atelier de Porto", pt: "Ateliê do Porto" },
  atelier_founded_label: { en: "Established", fr: "Fondé en", pt: "Fundado em" },
  atelier_founded_value: { en: "1962", fr: "1962", pt: "1962" },
  atelier_specialism_label: { en: "Specialism", fr: "Spécialité", pt: "Especialidade" },
  atelier_specialism_value: { en: "Precision tailoring & construction", fr: "Tailleur de précision et construction", pt: "Alfaiataria de precisão e construção" },
  atelier_hands_label: { en: "Hands per garment", fr: "Mains par vêtement", pt: "Mãos por peça" },
  atelier_hands_value: { en: "12", fr: "12", pt: "12" },

  chapter_card_title: { en: "About this chapter", fr: "À propos de ce chapitre", pt: "Sobre este capítulo" },
  chapter_status_label: { en: "Status", fr: "Statut", pt: "Estado" },
  chapter_status_value: { en: "In active use", fr: "En usage actif", pt: "Em uso ativo" },
  chapter_verified_label: {
    en: "Logged",
    fr: "Enregistré",
    pt: "Registado",
  },
  chapter_owner_label: { en: "Chapter", fr: "Chapitre", pt: "Capítulo" },
  chapter_owner_value: { en: "Ownership begins", fr: "Le début de la possession", pt: "O início da posse" },


  // Archive transition
  transition_saving: { en: "Saving to Archive…", fr: "Enregistrement dans les archives…", pt: "A guardar no Arquivo…" },
  transition_provenance: { en: "Updating provenance…", fr: "Mise à jour de la provenance…", pt: "A atualizar a proveniência…" },
  transition_reflection: { en: "Generating reflection…", fr: "Génération de la réflexion…", pt: "A gerar reflexão…" },
  transition_assessing: { en: "Assessing garment history…", fr: "Évaluation de l'historique du vêtement…", pt: "A avaliar o histórico da peça…" },
  transition_complete: { en: "Complete.", fr: "Terminé.", pt: "Concluído." },

  // AI Reflection (archive, featured)
  ai_reflection_title: { en: "AI Reflection", fr: "Réflexion IA", pt: "Reflexão de IA" },

  // From the Archives
  from_the_archives_title: { en: "From the Archives", fr: "Depuis les Archives", pt: "Dos Arquivos" },
  from_the_archives_subtitle: {
    en: "Every wear, repair and journey contributes to this garment's provenance.",
    fr: "Chaque port, réparation et voyage contribue à la provenance de ce vêtement.",
    pt: "Cada uso, reparação e percurso contribui para a proveniência desta peça.",
  },
  archive_framing_line: {
    en: "Your archive so far, plus what a well-cared-for coat's next few years might look like.",
    fr: "Vos archives à ce jour, ainsi qu'un aperçu des prochaines années d'un manteau bien entretenu.",
    pt: "O seu arquivo até agora, além de uma previsão dos próximos anos de um casaco bem cuidado.",
  },
  archive_projected_tag: { en: "Projected", fr: "Projeté", pt: "Projetado" },
  archive_cat_acquisition: { en: "Acquisition", fr: "Acquisition", pt: "Aquisição" },
  archive_title_acquisition: { en: "Purchased", fr: "Acheté", pt: "Comprado" },
  archive_desc_acquisition: { en: "Entered into your collection.", fr: "Entré dans votre collection.", pt: "Adicionado à sua coleção." },

  archive_cat_journey: { en: "First Journey", fr: "Premier Voyage", pt: "Primeiro percurso" },
  archive_title_journey: { en: "Weekend in Edinburgh", fr: "Week-end à Édimbourg", pt: "Fim de semana em Edimburgo" },
  archive_desc_journey: { en: "First memory recorded.", fr: "Premier souvenir enregistré.", pt: "Primeira memória registada." },

  archive_cat_maintenance: { en: "Maintenance", fr: "Entretien", pt: "Manutenção" },
  archive_title_maintenance: { en: "Buttons may need professional repair", fr: "Les boutons pourraient nécessiter une réparation professionnelle", pt: "Os botões podem precisar de reparação profissional" },
  archive_desc_maintenance: { en: "Around year 2, based on typical wear.", fr: "Vers la 2e année, selon l'usure habituelle.", pt: "Por volta do ano 2, com base no desgaste típico." },

  archive_cat_milestone: { en: "Milestone", fr: "Étape Marquante", pt: "Marco" },
  archive_title_milestone: { en: "May reach 50 wears", fr: "Pourrait atteindre 50 ports", pt: "Pode alcançar 50 usos" },
  archive_desc_milestone: { en: "Around year 2, at typical wear frequency.", fr: "Vers la 2e année, à une fréquence d'usage habituelle.", pt: "Por volta do ano 2, em frequência de uso típica." },

  archive_cat_restoration: { en: "Restoration", fr: "Restauration", pt: "Restauração" },
  archive_title_restoration: { en: "Buttons may need replacing", fr: "Les boutons pourraient devoir être remplacés", pt: "Os botões podem precisar ser substituídos" },
  archive_desc_restoration: { en: "Around year 3, to extend service life.", fr: "Vers la 3e année, pour prolonger la durée de vie.", pt: "Por volta do ano 3, para prolongar a vida útil." },

  archive_cat_transfer: { en: "Transfer", fr: "Transfert", pt: "Transferência" },
  archive_title_transfer: { en: "Ownership may transfer", fr: "La propriété pourrait être transférée", pt: "A propriedade pode ser transferida" },
  archive_desc_transfer: { en: "If passed on, digital provenance would transfer with it.", fr: "Si transmis, la provenance numérique serait transférée avec lui.", pt: "Se repassada, a proveniência digital seria transferida junto." },

  // Curator's Notes
  curators_notes_title: { en: "Curator's Notes", fr: "Notes du Conservateur", pt: "Notas do Curador" },
  curators_notes_body: {
    en: "This garment has matured through four winters, travelled across three cities and remained in exceptional condition. Rather than being replaced, it has been maintained, repaired and continuously worn, an ownership pattern that reflects the principles of circular design. Its documented history suggests a product intended to endure well beyond the industry average.",
    fr: "Ce vêtement a mûri à travers quatre hivers, voyagé dans trois villes et est resté dans un état exceptionnel. Plutôt que d'être remplacé, il a été entretenu, réparé et porté continuellement, une habitude de possession qui reflète les principes du design circulaire. Son histoire documentée suggère un produit conçu pour durer bien au-delà de la moyenne du secteur.",
    pt: "Esta peça amadureceu ao longo de quatro invernos, viajou por três cidades e permaneceu em condição excepcional. Em vez de ser substituída, foi mantida, reparada e usada continuamente, um padrão de posse que reflete os princípios do design circular. A sua história documentada sugere um produto feito para durar muito além da média do setor.",
  },

  // Ownership Summary
  ownership_summary_title: { en: "Ownership Summary", fr: "Résumé de Propriété", pt: "Resumo de Propriedade" },
  recorded_wears: { en: "Recorded wears", fr: "Ports enregistrés", pt: "Usos registados" },
  environmental_ranking: { en: "Environmental ranking", fr: "Classement Environnemental", pt: "Classificação Ambiental" },
  archive_entries_count: { en: "Archive entries", fr: "Entrées d'archives", pt: "Entradas no arquivo" },
  save_another_moment: { en: "+ Save another moment", fr: "+ Enregistrer un autre moment", pt: "+ Guardar outro momento" },

  // Today's Edit
  menu_go_spotify: { en: "Go straight to Spotify", fr: "Aller directement sur Spotify", pt: "Ir direto para o Spotify" },
  menu_room_or_spotify: { en: "Where would you like to listen?", fr: "Où souhaitez-vous écouter ?", pt: "Onde quer ouvir?" },
  menu_play_artist: { en: "Play {artist}", fr: "Écouter {artist}", pt: "Ouvir {artist}" },
  menu_pause: { en: "Pause", fr: "Pause", pt: "Pausar" },
  menu_weather_locate: { en: "Show today's weather", fr: "Afficher la météo du jour", pt: "Mostrar o clima de hoje" },
  menu_weather_rain: { en: "Rain {n}%", fr: "Pluie {n} %", pt: "Chuva {n}%" },
  menu_weather_wind: { en: "Wind {n}", fr: "Vent {n}", pt: "Vento {n}" },
  menu_weather_humidity: { en: "Humidity {n}%", fr: "Humidité {n} %", pt: "Umidade {n}%" },
  menu_soundtrack_label: { en: "Today's Soundtrack", fr: "La bande-son du jour", pt: "A trilha do dia" },
  menu_edit_label: { en: "Today's Edit", fr: "Aujourd'hui", pt: "Hoje" },
  menu_tip_default: { en: "Wear it with care.", fr: "À porter avec soin.", pt: "Use com cuidado." },
  menu_tip_rain: { en: "Wear it buttoned.", fr: "À porter boutonné.", pt: "Use abotoado." },
  menu_tip_cold: { en: "Wear it closed.", fr: "À porter fermé.", pt: "Use fechado." },
  menu_tip_mild: { en: "Wear it open.", fr: "À porter ouvert.", pt: "Use aberto." },
  menu_tip_warm: { en: "Carry it, just in case.", fr: "À emporter, au cas où.", pt: "Leve-o, por via das dúvidas." },
  todays_edit_title: { en: "Today's Edit", fr: "La Sélection du Jour", pt: "A Seleção de Hoje" },
  signoff_with_care: { en: "With care,", fr: "Avec soin,", pt: "Com carinho," },
  a11y_add: { en: "Add a photo or garment", fr: "Ajouter une photo ou une pièce", pt: "Adicionar uma foto ou peça" },
  a11y_voice_input: { en: "Ask by voice", fr: "Demander à voix haute", pt: "Perguntar por voz" },
  a11y_voice_stop: { en: "Stop recording", fr: "Arrêter l'enregistrement", pt: "Parar a gravação" },
  a11y_submit: { en: "Send question", fr: "Envoyer la question", pt: "Enviar pergunta" },
  a11y_filter_date: { en: "Filter by date logged", fr: "Filtrer par date d'ajout", pt: "Filtrar por data de registo" },
  a11y_remove_item: { en: "Remove {name}", fr: "Retirer {name}", pt: "Remover {name}" },
  a11y_selected_photo: { en: "Selected photo", fr: "Photo sélectionnée", pt: "Foto selecionada" },
  a11y_opens_spotify: { en: "(opens Spotify in a new tab)", fr: "(ouvre Spotify dans un nouvel onglet)", pt: "(abre o Spotify numa nova separador)" },
  ask_thinking: { en: "Your coat is thinking\u2026", fr: "Votre manteau r\u00e9fl\u00e9chit\u2026", pt: "O seu casaco est\u00e1 a pensar\u2026" },
  ask_anything_placeholder: { en: "Ask anything about your wardrobe\u2026", fr: "Posez une question sur votre garde-robe\u2026", pt: "Pergunte algo sobre o seu guarda-roupa\u2026" },
  ask_anything_fallback: {
    en: "I can help with questions like \u201cWhat should I wear today?\u201d, \u201cWhat haven't I worn in a while?\u201d, \u201cWhat's ready to wear right now?\u201d, or \u201cHow do I keep my coat looking new?\u201d",
    fr: "Je peux répondre à des questions comme \u00ab\u00a0Que devrais-je porter aujourd'hui\u00a0?\u00a0\u00bb, \u00ab\u00a0Qu'est-ce que je n'ai pas porté depuis longtemps\u00a0?\u00a0\u00bb, \u00ab\u00a0Qu'est-ce qui est prêt à porter maintenant\u00a0?\u00a0\u00bb, ou \u00ab\u00a0Comment garder mon manteau comme neuf\u00a0?\u00a0\u00bb",
    pt: "Posso ajudar com perguntas como \u201cO que devo vestir hoje?\u201d, \u201cO que não uso há um tempo?\u201d, \u201cO que está pronto para usar agora?\u201d, ou \u201cComo mantenho meu casaco como novo?\u201d",
  },
  ask_anything_not_worn_intro: { en: "It's been a while since you wore", fr: "Cela fait un moment que vous n'avez pas porté", pt: "Há algum tempo que não o usa" },
  ask_anything_empty_wardrobe: { en: "Add a piece to your wardrobe first, then ask again.", fr: "Ajoutez d'abord une pièce à votre garde-robe, puis reposez la question.", pt: "Adicione uma peça ao seu guarda-roupa primeiro e pergunte novamente." },
  attach_add_photo: { en: "Add a photo", fr: "Ajouter une photo", pt: "Adicionar uma foto" },
  attach_reference_garment: { en: "Reference a specific garment", fr: "Référencer une pièce précise", pt: "Referenciar uma peça específica" },
  attach_choose_garment: { en: "Choose a garment", fr: "Choisir une pièce", pt: "Escolher uma peça" },
  attach_remove_label: { en: "Remove", fr: "Supprimer", pt: "Remover" },
  mic_recording_label: { en: "Listening\u2026", fr: "Écoute en cours\u2026", pt: "A ouvir\u2026" },
  mic_transcribing_label: { en: "Transcribing\u2026", fr: "Transcription en cours\u2026", pt: "A transcrever\u2026" },
  mic_transcription_failed: { en: "Couldn't hear that, try typing instead.", fr: "Impossible de comprendre, essayez de taper.", pt: "Não foi possível entender, tente digitar." },
  ask_anything_about_item: { en: "About", fr: "\u00c0 propos de", pt: "Sobre" },
  ask_reply_from: { en: "Your coat", fr: "Votre manteau", pt: "O seu casaco" },
  ask_reply_from_wardrobe: { en: "Your wardrobe", fr: "Votre garde-robe", pt: "O seu guarda-roupa" },
  ask_suggest_intro: { en: "Try asking", fr: "Essayez de demander", pt: "Experimente perguntar" },
  ask_suggest_care: { en: "How do I keep my coat looking new?", fr: "Comment garder mon manteau comme neuf\u00a0?", pt: "Como mantenho meu casaco como novo?" },
  ask_suggest_wear: { en: "What should I wear today?", fr: "Que devrais-je porter aujourd'hui\u00a0?", pt: "O que devo vestir hoje?" },
  ask_suggest_ready: { en: "What's ready to wear right now?", fr: "Qu'est-ce qui est prêt à porter maintenant\u00a0?", pt: "O que está pronto para usar agora?" },
  ask_suggest_origin: { en: "Where was it made?", fr: "Où a-t-il été fabriqué\u00a0?", pt: "Onde ele foi feito?" },
  ask_suggest_wash: { en: "Can I wash it?", fr: "Puis-je le laver\u00a0?", pt: "Posso lavá-lo?" },
  ask_suggest_repair: { en: "Can it be repaired?", fr: "Peut-il être réparé\u00a0?", pt: "Ele pode ser consertado?" },
  ask_suggest_next: { en: "What do I do when I'm done with it?", fr: "Que faire quand je n'en veux plus\u00a0?", pt: "O que faço quando não quiser mais?" },
  ask_suggest_lifespan: { en: "How long will it last?", fr: "Combien de temps va-t-il durer\u00a0?", pt: "Quanto tempo ele vai durar?" },
  ask_suggest_materials: { en: "What is it made of?", fr: "De quoi est-il fait\u00a0?", pt: "Do que ele é feito?" },
  ask_suggest_sustainability: { en: "Is it sustainable?", fr: "Est-il écoresponsable\u00a0?", pt: "Ele é sustentável?" },
  ask_status_speaking: { en: "Speaking", fr: "En train de parler", pt: "A falar" },
  ask_status_finished: { en: "Finished {n}s", fr: "Terminé · {n}\u00a0s", pt: "Concluído · {n}\u00a0s" },
  ask_voice_note: { en: "Voice note · {t}", fr: "Note vocale · {t}", pt: "Nota de voz · {t}" },
  ask_card_store_when: { en: "Until autumn", fr: "Jusqu'à l'automne", pt: "Até o outono" },
  ask_lang_label: { en: "Language", fr: "Langue", pt: "Idioma" },
  ask_followup_intro: { en: "Ask next", fr: "Ensuite, demandez", pt: "Pergunte também" },
  ask_suggest_label: { en: "Suggested questions", fr: "Questions suggérées", pt: "Perguntas sugeridas" },
  coat_answer_care: {
    en: "**Brush me gently** after you wear me, and **steam me rather than iron.** Let me air out before you hang me up. I'm 70% recycled wool, so a little care goes a long way.",
    fr: "**Brossez-moi doucement** après m'avoir porté, et **passez-moi à la vapeur plutôt qu'au fer.** Laissez-moi m'aérer avant de me suspendre. Je suis en laine recyclée à 70\u00a0%, alors un peu de soin me fait durer longtemps.",
    pt: "**Escove-me com delicadeza** depois de me usar e **use vapor em vez de ferro.** Deixe-me arejar antes de me pendurar. Sou 70% lã reciclada, então um pouco de cuidado faz muita diferença.",
  },
  coat_answer_wash: {
    en: "**Hand wash only,** in cool water at 30°C at most. Most days it doesn't need washing: brush it and let it air out instead.",
    fr: "**Lavage à la main uniquement,** à l'eau froide, 30\u00a0°C maximum. La plupart du temps, il n'a pas besoin d'être lavé\u00a0: brossez-le et laissez-le s'aérer.",
    pt: "**Lave apenas à mão,** em água fria, a no máximo 30\u00a0°C. Na maioria dos dias, ele não precisa ser lavado: escove e deixe arejar.",
  },
  coat_answer_repair: {
    en: "Yes. **It's made to be repaired, not replaced.** Mend loose stitches early, and take bigger tears or a worn lining to a tailor.",
    fr: "Oui. **Il est conçu pour être réparé, pas remplacé.** Reprenez les coutures lâches tôt, et confiez les déchirures ou une doublure usée à un tailleur.",
    pt: "Sim. **Ele foi feito para ser consertado, não substituído.** Conserte costuras soltas logo e leve rasgos ou um forro gasto a um costureiro.",
  },
  coat_answer_next: {
    en: "When you're ready to let it go, you can **resell it, donate it, return it to COS or recycle it.** About 92% of it can be recycled.",
    fr: "Quand vous serez prêt à vous en séparer, vous pourrez **le revendre, le donner, le retourner chez COS ou le recycler.** Environ 92\u00a0% du manteau est recyclable.",
    pt: "Quando estiver pronto para se desfazer dele, pode **revendê-lo, doá-lo, devolvê-lo à COS ou reciclá-lo.** Cerca de 92% dele é reciclável.",
  },
  coat_answer_origin: {
    en: "Its wool was grown in **New Zealand** and spun in **Italy**, and the coat was made in **Portugal** before reaching Paris. That's about 21,400 km.",
    fr: "Sa laine vient de **Nouvelle-Zélande** et a été filée en **Italie**, puis le manteau a été confectionné au **Portugal** avant d'arriver à Paris\u00a0: environ 21\u00a0400\u00a0km.",
    pt: "A lã veio da **Nova Zelândia** e foi fiada na **Itália**, e o casaco foi confeccionado em **Portugal** antes de chegar a Paris: cerca de 21.400\u00a0km.",
  },
  coat_answer_lifespan: {
    en: "With regular care, it should last **8 to 10 years.** It scores 8.5 out of 10 for how easy it is to repair.",
    fr: "Bien entretenu, il devrait durer **8 à 10 ans.** Sa note de réparabilité est de 8,5 sur 10.",
    pt: "Com cuidados regulares, ele deve durar **de 8 a 10 anos.** A nota de reparabilidade dele é 8,5 de 10.",
  },
  coat_answer_materials: {
    en: "It's **70% recycled wool,** certified to the Responsible Wool Standard and the Global Recycled Standard.",
    fr: "Il est composé à **70\u00a0% de laine recyclée,** certifiée Responsible Wool Standard et Global Recycled Standard.",
    pt: "Ele é feito de **70% de lã reciclada,** certificada pelo Responsible Wool Standard e pelo Global Recycled Standard.",
  },
  coat_answer_sustainability: {
    en: "It's **70% recycled wool,** certified to the Responsible Wool Standard and the Global Recycled Standard, and about 92% of it can be recycled at the end of its life.",
    fr: "Il est composé à **70\u00a0% de laine recyclée,** certifiée Responsible Wool Standard et Global Recycled Standard, et environ 92\u00a0% du manteau est recyclable en fin de vie.",
    pt: "Ele é feito de **70% de lã reciclada,** certificada pelo Responsible Wool Standard e pelo Global Recycled Standard, e cerca de 92% dele pode ser reciclado no fim da vida útil.",
  },
  ask_anything_days_since_worn: { en: "It's been {n} days since you last wore", fr: "Cela fait {n} jours que vous n'avez pas porté", pt: "Há {n} dias que não o usa" },
  ask_anything_never_logged: { en: "hasn't been logged as worn yet", fr: "n'a pas encore été enregistré comme porté", pt: "ainda não foi registado como usado" },
  your_prefix: { en: "your", fr: "votre", pt: "seu" },

  weather_unavailable: { en: "Enable location access for real-time weather.", fr: "Activez l'accès à la position pour la météo en temps réel.", pt: "Ative o acesso à localização para clima em tempo real." },

  why_this_piece_title: { en: "Why this piece?", fr: "Pourquoi cette pièce ?", pt: "Por que esta peça?" },
  reason_temperature: { en: "Suited to today's temperature", fr: "Adapté à la température d'aujourd'hui", pt: "Adequado à temperatura de hoje" },
  reason_not_worn: { en: "Not worn in {n} days", fr: "Pas porté depuis {n} jours", pt: "Não usado há {n} dias" },
  reason_condition: { en: "Excellent condition", fr: "État excellent", pt: "Condição excelente" },
  reason_weather: { en: "Well suited to changing weather", fr: "Bien adapté aux conditions changeantes", pt: "Bem adequado a condições variáveis" },
  reason_impact: { en: "Extends impact per wear", fr: "Prolonge l'impact par port", pt: "Estende o impacto por uso" },

  morning_brief_title: { en: "Morning Brief", fr: "Bulletin du Matin", pt: "Boletim Matinal" },
  listen_label: { en: "Listen", fr: "Écouter", pt: "Ouvir" },
  stop_label: { en: "Stop", fr: "Arrêter", pt: "Parar" },
  voice_unavailable: { en: "Spoken briefing isn't supported in this browser.", fr: "Le bulletin audio n'est pas pris en charge par ce navigateur.", pt: "O boletim falado não é compatível com este navegador." },
  recording_label: { en: "Recording…", fr: "Enregistrement…", pt: "A gravar…" },
  play_note_label: { en: "Play note", fr: "Lire la note", pt: "Ouvir nota" },
  note_saved_label: { en: "Saved", fr: "Enregistré", pt: "Guardado" },
  re_record_label: { en: "Re-record", fr: "Réenregistrer", pt: "Regravar" },
  delete_note_label: { en: "Delete", fr: "Supprimer", pt: "Eliminar" },
  mic_unavailable: { en: "Microphone isn't available in this browser.", fr: "Le microphone n'est pas disponible dans ce navigateur.", pt: "O microfone não está disponível neste navegador." },
  mic_permission_denied: { en: "Microphone access was denied.", fr: "L'accès au microphone a été refusé.", pt: "O acesso ao microfone foi negado." },
  voice_note_transcript_label: { en: "Transcript", fr: "Transcription", pt: "Transcrição" },

  alternatives_title: { en: "Also Consider", fr: "À Considérer Aussi", pt: "Considere Também" },

  readiness_title: { en: "Garment Readiness", fr: "État de Préparation", pt: "Prontidão da Peça" },

  interlude_title: { en: "Interlude", fr: "Interlude", pt: "Interlúdio" },
  interlude_supporting: {
    en: "A quiet accompaniment to today's recommendation.",
    fr: "Un accompagnement discret à la recommandation du jour.",
    pt: "Um acompanhamento discreto para a recomendação de hoje.",
  },

  atmosphere_after_rain_title: { en: "After Rain", fr: "Après la Pluie", pt: "Depois da Chuva" },
  atmosphere_after_rain_desc_1: { en: "A cool city after rainfall.", fr: "Une ville fraîche après la pluie.", pt: "Uma cidade fresca após a chuva." },
  atmosphere_after_rain_desc_2: { en: "Soft tailoring. Quiet galleries.", fr: "Une coupe douce. Des galeries silencieuses.", pt: "Alfaiataria suave. Galerias silenciosas." },
  atmosphere_after_rain_desc_3: { en: "The sound of footsteps on old stone.", fr: "Le bruit des pas sur une pierre ancienne.", pt: "O som de passos sobre pedra antiga." },

  atmosphere_first_espresso_title: { en: "First Espresso", fr: "Premier Espresso", pt: "Primeiro Espresso" },
  atmosphere_first_espresso_desc_1: { en: "The city still half-asleep.", fr: "La ville encore à moitié endormie.", pt: "A cidade ainda meio adormecida." },
  atmosphere_first_espresso_desc_2: { en: "Steam rising from a small cup.", fr: "De la vapeur s'élevant d'une petite tasse.", pt: "Vapor a subir de uma chávena pequena." },
  atmosphere_first_espresso_desc_3: { en: "A day not yet decided.", fr: "Une journée pas encore décidée.", pt: "Um dia ainda não decidido." },

  atmosphere_north_window_title: { en: "North Window", fr: "Fenêtre Nord", pt: "Janela Norte" },
  atmosphere_north_window_desc_1: { en: "Grey light through tall glass.", fr: "Une lumière grise à travers de hautes vitres.", pt: "Luz cinzenta através de vidros altos." },
  atmosphere_north_window_desc_2: { en: "A room that asks for nothing.", fr: "Une pièce qui ne demande rien.", pt: "Uma divisão que não pede nada." },
  atmosphere_north_window_desc_3: { en: "Wool, wood smoke, and long silences.", fr: "Laine, fumée de bois et longs silences.", pt: "Lã, fumaça de lenha e longos silêncios." },

  atmosphere_winter_sun_title: { en: "Winter Sun", fr: "Soleil d'Hiver", pt: "Sol de Inverno" },
  atmosphere_winter_sun_desc_1: { en: "Low light across bare branches.", fr: "Une lumière basse sur des branches nues.", pt: "Luz baixa sobre galhos nus." },
  atmosphere_winter_sun_desc_2: { en: "A coat worth stepping out in.", fr: "Un manteau qui mérite qu'on sorte.", pt: "Um casaco que vale a pena vestir para sair." },
  atmosphere_winter_sun_desc_3: { en: "The particular clarity of cold, bright air.", fr: "La clarté particulière d'un air froid et lumineux.", pt: "A clareza particular do ar frio e luminoso." },

  atmosphere_between_seasons_title: { en: "Between Seasons", fr: "Entre les Saisons", pt: "Entre Estações" },
  atmosphere_between_seasons_desc_1: { en: "Neither warm nor cold.", fr: "Ni chaud ni froid.", pt: "Nem quente nem frio." },
  atmosphere_between_seasons_desc_2: { en: "A wardrobe caught between two seasons.", fr: "Une garde-robe prise entre deux saisons.", pt: "Um guarda-roupa entre duas estações." },
  atmosphere_between_seasons_desc_3: { en: "Light that changes its mind by the hour.", fr: "Une lumière qui change d'avis à chaque heure.", pt: "Uma luz que muda de ideia a cada hora." },

  atmosphere_quiet_modernism_title: { en: "Quiet Modernism", fr: "Modernisme Discret", pt: "Modernismo Discreto" },
  atmosphere_quiet_modernism_desc_1: { en: "Clean lines. Warm concrete.", fr: "Des lignes épurées. Du béton chaleureux.", pt: "Linhas limpas. Concreto acolhedor." },
  atmosphere_quiet_modernism_desc_2: { en: "A room that says little and means it.", fr: "Une pièce qui dit peu et le pense vraiment.", pt: "Uma divisão que diz pouco e é sincera." },
  atmosphere_quiet_modernism_desc_3: { en: "Evening arriving without announcement.", fr: "Le soir arrivant sans prévenir.", pt: "A noite a chegar sem aviso." },

  atmosphere_glasshouse_title: { en: "Glasshouse", fr: "Serre de Verre", pt: "Casa de Vidro" },
  atmosphere_glasshouse_desc_1: { en: "Warm air through an open window.", fr: "Un air chaud à travers une fenêtre ouverte.", pt: "Ar quente por uma janela aberta." },
  atmosphere_glasshouse_desc_2: { en: "Green light through glass and leaves.", fr: "Une lumière verte à travers le verre et les feuilles.", pt: "Luz verde através do vidro e das folhas." },
  atmosphere_glasshouse_desc_3: { en: "A held breath before evening.", fr: "Un souffle retenu avant le soir.", pt: "Uma respiração suspensa antes do entardecer." },

  atmosphere_late_afternoon_title: { en: "Late Afternoon", fr: "Fin d'Après-midi", pt: "Fim de Tarde" },
  atmosphere_late_afternoon_desc_1: { en: "Long shadows across the room.", fr: "De longues ombres traversant la pièce.", pt: "Longas sombras a atravessar a divisão." },
  atmosphere_late_afternoon_desc_2: { en: "The day slowing down before it ends.", fr: "La journée qui ralentit avant de finir.", pt: "O dia a abrandar antes de terminar." },
  atmosphere_late_afternoon_desc_3: { en: "Coffee gone cold, forgotten mid-thought.", fr: "Un café refroidi, oublié en pleine pensée.", pt: "Um café frio, esquecido no meio de um pensamento." },

  book_note_flights: { en: "Fragments that drift like weather.", fr: "Des fragments qui dérivent comme le temps.", pt: "Fragmentos que vagam como o clima." },
  book_note_on_earth: { en: "Tender, unhurried, and quietly devastating.", fr: "Tendre, posé, et discrètement bouleversant.", pt: "Terno, sem pressa, e discretamente devastador." },
  book_note_ongoingness: { en: "Brief, exact, and quietly profound.", fr: "Bref, précis, et discrètement profond.", pt: "Breve, exato, e discretamente profundo." },
  book_note_m_train: { en: "A wandering, unhurried kind of memoir.", fr: "Un mémoire vagabond, sans hâte.", pt: "Uma memória errante, sem pressa." },
  book_note_copenhagen_trilogy: { en: "Spare, unflinching, and quietly devastating.", fr: "Sobre, sans détour, et discrètement bouleversant.", pt: "Contido, direto, e discretamente devastador." },
  book_note_a_mans_place: { en: "Precise, restrained, and deeply felt.", fr: "Précis, retenu, et profondément ressenti.", pt: "Preciso, contido, e profundamente sentido." },
  book_note_where_reasons_end: { en: "Spare and devastating in equal measure.", fr: "Sobre et bouleversant à parts égales.", pt: "Contido e devastador em igual medida." },
  book_note_outline: { en: "Observant, restrained and quietly human.", fr: "Observateur, retenu et discrètement humain.", pt: "Observador, contido e discretamente humano." },
  book_note_cost_of_living: {
    en: "A thoughtful companion for slow afternoons and changing light.",
    fr: "Une compagnie précieuse pour les après-midis lents et la lumière changeante.",
    pt: "Uma companhia pensativa para tardes lentas e luz em mudança.",
  },

  enter_listening_room: { en: "Enter the Listening Room", fr: "Entrer dans la Salle d'Écoute", pt: "Entrar na Sala de Escuta" },
  listening_room_title: { en: "The Listening Room", fr: "La Salle d'Écoute", pt: "A Sala de Escuta" },
  todays_atmosphere_title: { en: "Today's Atmosphere", fr: "L'Atmosphère du Jour", pt: "A Atmosfera de Hoje" },
  editorial_notes_title: { en: "Editorial Notes", fr: "Notes Éditoriales", pt: "Notas Editoriais" },
  listening_nearby_title: { en: "Listening Nearby", fr: "À Écouter", pt: "Para Ouvir" },
  reading_nearby_title: { en: "Reading Nearby", fr: "À Lire", pt: "Para Ler" },
  continue_listening_label: { en: "Continue Listening", fr: "Continuer l'Écoute", pt: "Continuar a ouvir" },
  return_to_todays_edit: { en: "Return", fr: "Retour", pt: "Voltar" },
  ready_to_wear: { en: "Ready to wear", fr: "Prêt à porter", pt: "Pronto para usar" },
  estimated_after_wears: { en: "Estimated after {n} additional wears", fr: "Estimé après {n} ports supplémentaires", pt: "Estimado após mais {n} usos" },

  // Editorial weather observations: no percentages, no technical terms
  obs_rain: { en: "Light rain later today makes outerwear a thoughtful choice.", fr: "De la pluie légère plus tard aujourd'hui fait de la veste un choix judicieux.", pt: "Chuva leve mais tarde hoje torna o casaco uma escolha ponderada." },
  obs_warming: { en: "The day begins cool before warming into the afternoon.", fr: "La journée commence fraîche avant de se réchauffer dans l'après-midi.", pt: "O dia começa frio antes de esquentar à tarde." },
  obs_cool: { en: "Cool temperatures favour soft wool layers today.", fr: "Les températures fraîches favorisent les couches de laine douce aujourd'hui.", pt: "As temperaturas frias favorecem camadas macias de lã hoje." },
  obs_clear_warm: { en: "Clear skies call for lighter natural fibres.", fr: "Un ciel dégagé appelle des fibres naturelles plus légères.", pt: "Céu limpo pede fibras naturais mais leves." },
  obs_mild: { en: "A crisp morning gives way to a mild afternoon.", fr: "Une matinée vive cède la place à un après-midi doux.", pt: "Uma manhã fresca dá lugar a uma tarde amena." },
  obs_default: { en: "An open day, with room for whatever you reach for first.", fr: "Une journée ouverte, prête pour ce que vous choisirez en premier.", pt: "Um dia em aberto, pronto para o que escolher primeiro." },
  obs_default_2: { en: "A day that asks for very little, and rewards care.", fr: "Une journée qui demande peu, et récompense le soin.", pt: "Um dia que pede pouco e recompensa o cuidado." },
  obs_default_3: { en: "Nothing in the forecast to work around today.", fr: "Rien dans les prévisions à contourner aujourd'hui.", pt: "Nada na previsão para contornar hoje." },
  obs_cool_2: { en: "There's a chill in the air that wool was made for.", fr: "Il y a dans l'air une fraîcheur faite pour la laine.", pt: "Há um frio no ar feito para a lã." },
  obs_mild_2: { en: "Mild from start to finish, so one good layer will do.", fr: "Doux du début à la fin : une bonne couche suffira.", pt: "Ameno do começo ao fim: uma boa camada basta." },
  obs_rain_2: { en: "Showers on the way; reach for something that sheds them.", fr: "Des averses arrivent ; choisissez une pièce qui les laisse glisser.", pt: "Pancadas a caminho; escolha algo que as deixe escorrer." },

  // Garment reasoning line, editorial not technical
  reasoning_rain: { en: "Ideal for today's changing conditions. Layer over a lightweight knit for comfort throughout the day.", fr: "Idéal pour les conditions changeantes d'aujourd'hui. Superposez avec un tricot léger pour plus de confort tout au long de la journée.", pt: "Ideal para as condições variáveis de hoje. Combine com uma malha leve para mais conforto ao longo do dia." },
  reasoning_cool: { en: "A dependable layer for today's cooler air, effortless from morning through evening.", fr: "Une couche fiable pour l'air plus frais d'aujourd'hui, sans effort du matin au soir.", pt: "Uma camada confiável para o ar mais frio de hoje, sem esforço da manhã à noite." },
  reasoning_warm: { en: "Light enough for today's warmth, considered enough to last.", fr: "Assez léger pour la chaleur d'aujourd'hui, assez réfléchi pour durer.", pt: "Leve o suficiente para o calor de hoje, pensado o suficiente para durar." },
  reasoning_default: { en: "At ease indoors or out, from the first errand to the last.", fr: "À l'aise dedans comme dehors, de la première course à la dernière.", pt: "À vontade dentro ou fora, da primeira tarefa à última." },
  reasoning_default_2: { en: "It goes over almost anything you own.", fr: "Il se porte par-dessus presque tout ce que vous avez.", pt: "Vai por cima de quase tudo o que tem." },
  reasoning_default_3: { en: "The piece that makes the rest of the outfit simple.", fr: "La pièce qui simplifie le reste de la tenue.", pt: "A peça que simplifica o resto do look." },
  reasoning_cool_2: { en: "Warm wool for colder air, without the bulk.", fr: "De la laine chaude pour l'air plus froid, sans épaisseur.", pt: "Lã quente para o ar mais frio, sem volume." },

  morning_label: { en: "Morning", fr: "Matin", pt: "Manhã" },
  afternoon_label: { en: "Afternoon", fr: "Après-midi", pt: "Tarde" },
  evening_label: { en: "Evening", fr: "Soir", pt: "Noite" },
  rain_expected: { en: "Light rain expected later today.", fr: "Pluie légère attendue plus tard aujourd'hui.", pt: "Chuva leve esperada mais tarde hoje." },
  clear_expected: { en: "Clear conditions expected today.", fr: "Conditions dégagées attendues aujourd'hui.", pt: "Condições claras esperadas hoje." },

  not_worn_week: { en: "Not worn in over a week", fr: "Pas porté depuis plus d'une semaine", pt: "Não usado há mais de uma semana" },
  not_worn_two_weeks: { en: "Not worn in over two weeks", fr: "Pas porté depuis plus de deux semaines", pt: "Não usado há mais de duas semanas" },
  not_worn_month: { en: "Not worn in over a month", fr: "Pas porté depuis plus d'un mois", pt: "Não usado há mais de um mês" },

  recently_maintained: { en: "Recently maintained", fr: "Entretenu récemment", pt: "Mantido recentemente" },
  estimated_maintenance: { en: "Estimated maintenance", fr: "Entretien estimé", pt: "Manutenção estimada" },
  years_word: { en: "years", fr: "ans", pt: "anos" },

  // What's next
  ready_pass_on: { en: "Ready to pass it on?", fr: "Prêt à le transmettre ?", pt: "Pronto para repassar?" },
  choose_next: { en: "Choose what happens next", fr: "Choisissez la suite", pt: "Escolha o que acontece a seguir" },
  resell: { en: "Resell", fr: "Revendre", pt: "Revender" },
  thrift: { en: "Thrift", fr: "Donner", pt: "Doar" },
  repair: { en: "Repair", fr: "Réparer", pt: "Consertar" },
  recycle: { en: "Recycle", fr: "Recycler", pt: "Reciclar" },
  donate_locally: { en: "Donate locally", fr: "Faire un don localement", pt: "Doar localmente" },
  find_tailor: { en: "Find a tailor nearby", fr: "Trouver un tailleur à proximité", pt: "Encontrar um costureiro próximo" },
  return_to_cos: { en: "Return to COS", fr: "Retourner chez COS", pt: "Devolver à COS" },
  location_note: {
    en: "Thrift and Repair open a nearby-places search. Your browser may ask for location access.",
    fr: "Donner et Réparer ouvrent une recherche à proximité. Votre navigateur peut demander l'accès à votre position.",
    pt: "Doar e Consertar abrem uma pesquisa de locais próximos. O seu navegador pode pedir acesso à localização.",
  },
  why_brands_participate: { en: "Why COS participates", fr: "Pourquoi COS participe", pt: "Por que a COS participa" },
  brand_incentive_note: {
    en: "Every resell, repair, or return routed through this passport gives COS a repeat touchpoint with you, and first right of refusal when the garment eventually leaves your closet.",
    fr: "Chaque revente, réparation ou retour effectué via ce passeport donne à COS un point de contact récurrent avec vous, et la priorité lorsque le vêtement quittera votre garde-robe.",
    pt: "Cada revenda, reparação ou devolução feita através deste passaporte dá à COS um ponto de contacto recorrente consigo, e prioridade quando a peça acabar por sair do seu guarda-roupa.",
  },

  // Story
  story_behind_it: { en: "The story behind it", fr: "L'histoire derrière", pt: "A história por trás" },
  story_sentence_1: {
    en: "Your coat began on sheep farms in New Zealand,",
    fr: "Votre manteau a commencé dans des fermes ovines en Nouvelle-Zélande,",
    pt: "O seu casaco começou em quintas de ovelhas na Nova Zelândia,",
  },
  story_sentence_2: {
    en: "before moving through European mills and into skilled hands in Portugal,",
    fr: "avant de passer par des filatures européennes puis entre des mains expertes au Portugal,",
    pt: "passou por fábricas europeias e chegou a mãos habilidosas em Portugal,",
  },
  story_sentence_3: {
    en: "designed to be worn, repaired, and passed on.",
    fr: "conçu pour être porté, réparé et transmis.",
    pt: "feito para ser usado, reparado e repassado.",
  },
  story_p2: {
    en: "Made with 70% recycled merino, its estimated footprint is about 30% below a typical wool coat.",
    fr: "Fait de 70 % de mérinos recyclé, son empreinte estimée est d'environ 30 % inférieure à celle d'un manteau en laine courant.",
    pt: "Feito com 70% de merino reciclado, a sua pegada estimada é cerca de 30% inferior à de um casaco de lã comum.",
  },
  crafted_to_last: { en: "Crafted to last. Designed to return.", fr: "Fabriqué pour durer. Conçu pour revenir.", pt: "Feito para durar. Pensado para voltar." },
  share_passport: { en: "Share passport", fr: "Partager le passeport", pt: "Partilhar passaporte" },
  save_to_wardrobe: { en: "Save to wardrobe", fr: "Ajouter à la garde-robe", pt: "Guardar no guarda-roupa" },
  shared: { en: "✓ Shared", fr: "✓ Partagé", pt: "✓ Partilhado" },
  link_copied: { en: "✓ Link copied", fr: "✓ Lien copié", pt: "✓ Link copiado" },
  saved: { en: "✓ Saved", fr: "✓ Enregistré", pt: "✓ Guardado" },

  // Personalization
  make_it_yours: { en: "Make it yours", fr: "Personnalisez-le", pt: "Torne-o seu" },
  when_wear: { en: "When do you think you'll wear this?", fr: "Quand pensez-vous le porter ?", pt: "Quando acha que o vai usar?" },
  moment_placeholder: {
    en: "Think about a place, date, or time and enter here.",
    fr: "Pensez à un lieu, une date ou un moment et écrivez-le ici.",
    pt: "Pense num lugar, data ou momento e escreva aqui.",
  },
  save_moment: { en: "Save this moment", fr: "Enregistrer ce moment", pt: "Guardar este momento" },
  est_lifespan: { en: "Est. lifespan", fr: "Durée de vie est.", pt: "Vida útil est." },
  closing_line: {
    en: "Once you wear the outfits, the outfits should not wear you.",
    fr: "Une fois que vous portez les tenues, elles ne doivent pas vous porter.",
    pt: "Depois de vestir as roupas, as roupas não devem te vestir.",
  },

  story_continues_title: { en: "The Story Continues", fr: "L'Histoire Continue", pt: "A História Continua" },
  thank_you_wearing_care: { en: "Thank you for wearing with care.", fr: "Merci de porter avec soin.", pt: "Obrigado por usar com cuidado." },
  closing_craftsmanship_line: {
    en: "Every story begins with craftsmanship.",
    fr: "Chaque histoire commence par le savoir-faire.",
    pt: "Cada história começa com o artesanato.",
  },
  closing_stewardship_line: {
    en: "Its lasting value is shaped through thoughtful ownership, careful stewardship and the moments collected along the way.",
    fr: "Sa valeur durable se construit à travers une possession réfléchie, un entretien attentif et les moments accumulés en chemin.",
    pt: "O seu valor duradouro é moldado por uma posse cuidadosa, uma administração atenta e os momentos reunidos ao longo do caminho.",
  },
  closing_evolve_line: {
    en: "This passport will continue to evolve alongside yours.",
    fr: "Ce passeport continuera d'évoluer aux côtés du vôtre.",
    pt: "Este passaporte continuará a evoluir juntamente com o seu.",
  },
  return_to_wardrobe: { en: "Return to My Wardrobe", fr: "Retour à Ma Garde-robe", pt: "Voltar ao Meu Guarda-roupa" },
  save_disclaimer: {
    en: "Saved on this device. It shows across your passport in a moment.",
    fr: "Enregistré sur cet appareil. Cela apparaît dans votre passeport dans un instant.",
    pt: "Guardado neste dispositivo. Aparece no seu passaporte dentro de momentos.",
  },
  saved_confirmation: { en: "Saved", fr: "Enregistré", pt: "Guardado" },
  footer_copyright: { en: "© 2026 Worn With Care", fr: "© 2026 Worn With Care", pt: "© 2026 Worn With Care" },
  footer_privacy: { en: "Privacy Policy", fr: "Politique de Confidentialité", pt: "Política de Privacidade" },
  footer_terms: { en: "Terms of Use", fr: "Conditions d'Utilisation", pt: "Termos de Uso" },
  legal_back: { en: "Back", fr: "Retour", pt: "Voltar" },
  close_label: { en: "Close", fr: "Fermer", pt: "Fechar" },
  footer_hide: { en: "Hide footer", fr: "Masquer le pied de page", pt: "Ocultar rodapé" },
  footer_show: { en: "Show footer", fr: "Afficher le pied de page", pt: "Mostrar rodapé" },
  menu_legal: { en: "About & legal", fr: "À propos et mentions", pt: "Sobre e avisos legais" },
  verification_panel_title: { en: "Verify this passport", fr: "Vérifier ce passeport", pt: "Verificar este passaporte" },
  verification_panel_body_pending: {
    en: "This passport's record is ready to be signed and published on Base, a public blockchain. Once it is, anyone can check that it hasn't changed since. Figures marked as estimates have not been independently verified.",
    fr: "Le dossier de ce passeport est prêt à être signé et publié sur Base, une blockchain publique. Une fois publié, chacun pourra vérifier qu'il n'a pas changé depuis. Les chiffres indiqués comme estimés n'ont pas été vérifiés de manière indépendante.",
    pt: "O registo deste passaporte está pronto para ser assinado e publicado na Base, uma blockchain pública. Depois disso, qualquer pessoa poderá verificar que não mudou. Os números indicados como estimativas não foram verificados de forma independente.",
  },
  verification_panel_body: {
    en: "This passport's record is signed by its publisher and published on Base, a public blockchain. Anyone can check that it hasn't changed since it was signed. Figures marked as estimates have not been independently verified.",
    fr: "Le dossier de ce passeport est signé par son éditeur et publié sur Base, une blockchain publique. Chacun peut vérifier qu'il n'a pas changé depuis sa signature. Les chiffres indiqués comme estimés n'ont pas été vérifiés de manière indépendante.",
    pt: "O registo deste passaporte é assinado por quem o publica e publicado na Base, uma blockchain pública. Qualquer pessoa pode verificar que não mudou desde a assinatura. Os números indicados como estimativas não foram verificados de forma independente.",
  },

  vr_checking: { en: "Checking the published record…", fr: "Vérification du dossier publié…", pt: "A verificar o registo publicado…" },
  vr_match_title: { en: "Digital Passport, published on Base", fr: "Passeport numérique, publié sur Base", pt: "Passaporte digital, publicado na Base" },
  vr_match_line: { en: "This page matches the published record", fr: "Cette page correspond au dossier publié", pt: "Esta página corresponde ao registo publicado" },
  vr_unpublished_title: { en: "Not yet published", fr: "Pas encore publié", pt: "Ainda não publicado" },
  vr_unpublished_sub: { en: "The record's fingerprint is ready but hasn't been published on Base yet.", fr: "L'empreinte du dossier est prête mais n'a pas encore été publiée sur Base.", pt: "A impressão digital do registo está pronta, mas ainda não foi publicada na Base." },
  vr_mismatch_title: { en: "This page doesn't match the published record", fr: "Cette page ne correspond pas au dossier publié", pt: "Esta página não corresponde ao registo publicado" },
  vr_mismatch_sub: { en: "The details shown here may have changed since the record was signed.", fr: "Les détails affichés ont peut-être changé depuis la signature du dossier.", pt: "Os detalhes mostrados podem ter mudado desde a assinatura do registo." },
  vr_revoked_title: { en: "This record was withdrawn", fr: "Ce dossier a été retiré", pt: "Este registo foi retirado" },
  vr_revoked_sub: { en: "Its publisher has revoked it on Base.", fr: "Son éditeur l'a révoqué sur Base.", pt: "Quem o publicou o revogou na Base." },
  vr_unreachable_title: { en: "Couldn't reach Base just now", fr: "Impossible de joindre Base pour le moment", pt: "Não foi possível aceder à Base agora" },
  vr_unreachable_sub: { en: "You can still check the public record yourself.", fr: "Vous pouvez tout de même consulter le dossier public.", pt: "Pode ainda consultar o registo público." },
  vr_publisher: { en: "Publisher", fr: "Éditeur", pt: "Publicado por" },
  vr_publisher_value: { en: "Worn With Care", fr: "Worn With Care", pt: "Worn With Care" },
  vr_passport: { en: "Passport", fr: "Passeport", pt: "Passaporte" },
  vr_fingerprint: { en: "Fingerprint", fr: "Empreinte", pt: "Impressão digital" },
  vr_published: { en: "Published", fr: "Publié", pt: "Publicado" },
  vr_network: { en: "Network", fr: "Réseau", pt: "Rede" },
  vr_view_record: { en: "View public record", fr: "Voir le dossier public", pt: "Ver o registo público" },
  vr_view_data: { en: "See the signed data", fr: "Voir les données signées", pt: "Ver os dados assinados" },
  vr_demo_tag: { en: "Includes estimates", fr: "Comprend des estimations", pt: "Inclui estimativas" },
  vr_resale: { en: "If this coat is resold, the next owner can check the same record.", fr: "Si ce manteau est revendu, le prochain propriétaire pourra vérifier le même dossier.", pt: "Se este casaco for revendido, o próximo dono poderá consultar o mesmo registo." },
  vr_proves: { en: "What this proves:", fr: "Ce que cela prouve :", pt: "O que isso prova:" },
  vr_proves_body: { en: "who published this record, and that it hasn't changed since.", fr: "qui a publié ce dossier, et qu'il n'a pas changé depuis.", pt: "quem publicou este registo e que ele não mudou desde então." },
  vr_not_proves: { en: "What it doesn't:", fr: "Ce que cela ne prouve pas :", pt: "O que isso não prova:" },
  vr_not_proves_body: { en: "that the details are true, or that a physical coat is this one. That takes independent audits and a secure chip in the label.", fr: "que les détails sont exacts, ni qu'un manteau physique est bien celui-ci. Il faudrait des audits indépendants et une puce sécurisée dans l'étiquette.", pt: "que os detalhes são verdadeiros, nem que um casaco físico é este. Isso exige auditorias independentes e um chip seguro na etiqueta." },
  dpp_record_pending: { en: "Passport record", fr: "Dossier du passeport", pt: "Registo do passaporte" },
  passport_record_pending: { en: "Passport Record", fr: "Dossier du passeport", pt: "Registo do passaporte" },
  vr_view_data_pending: { en: "See the record data", fr: "Voir les données du dossier", pt: "Ver os dados do registo" },
  sr_title: { en: "Part of this Digital Passport", fr: "Fait partie de ce passeport numérique", pt: "Faz parte deste passaporte digital" },
  sr_title_pending: { en: "Part of this passport’s record", fr: "Fait partie du dossier de ce passeport", pt: "Faz parte do registo deste passaporte" },
  sr_sub_materials: { en: "The stages, audits and figures on this page are in the record. Audits stay pending verification.", fr: "Les étapes, audits et chiffres de cette page figurent dans le dossier. Les audits restent en attente de vérification.", pt: "As etapas, auditorias e números desta página estão no registo. As auditorias continuam a aguardar verificação." },
  sr_sub_environment: { en: "The figures on this page are in the record. They are estimates.", fr: "Les chiffres de cette page figurent dans le dossier. Ce sont des estimations.", pt: "Os números desta página estão no registo. São estimativas." },
  record_on_base: { en: "Published on Base", fr: "Publié sur Base", pt: "Publicado na Base" },
  record_not_published_short: { en: "Not yet published", fr: "Pas encore publié", pt: "Ainda não publicado" },

  privacy_eyebrow: { en: "Privacy", fr: "Confidentialité", pt: "Privacidade" },
  privacy_title: { en: "Your wardrobe belongs to you.", fr: "Votre garde-robe vous appartient.", pt: "O seu guarda-roupa pertence-lhe." },
  privacy_subtitle: {
    en: "There are no accounts. What you save stays on your own device, and nothing you write is sold. Here is exactly what happens to it.",
    fr: "Il n'y a pas de compte. Ce que vous enregistrez reste sur votre appareil, et rien de ce que vous écrivez n'est vendu. Voici ce qui se passe exactement.",
    pt: "Não há contas. O que guarda fica no seu próprio dispositivo, e nada do que escreve é vendido. Veja exatamente o que acontece.",
  },
  privacy_s1_title: {
    en: "Stays on your device",
    fr: "Reste sur votre appareil",
    pt: "Fica no seu dispositivo",
  },
  privacy_s1_a: {
    en: "Saved moments, wardrobe items, photos, voice notes, ownership notes and passport stamps are stored only in this browser, on this device.",
    fr: "Les moments, les vêtements, les photos, les notes vocales, les notes de propriété et les tampons du passeport enregistrés sont stockés uniquement dans ce navigateur, sur cet appareil.",
    pt: "Momentos, peças, fotos, notas de voz, notas de propriedade e carimbos do passaporte guardados ficam armazenados apenas neste navegador, neste dispositivo.",
  },
  privacy_s1_b: {
    en: "They are not uploaded to a Worn With Care server and do not sync to other devices.",
    fr: "Ils ne sont pas envoyés à un serveur Worn With Care et ne se synchronisent pas avec d'autres appareils.",
    pt: "Eles não são enviados a um servidor da Worn With Care e não sincronizam com outros dispositivos.",
  },
  privacy_s1_c: {
    en: "Clearing your browser data deletes them.",
    fr: "Effacer les données de votre navigateur les supprime.",
    pt: "Limpar os dados do navegador os apaga.",
  },
  privacy_s2_title: {
    en: "Sent to other services, only when you use the feature",
    fr: "Envoyé à d'autres services, seulement quand vous utilisez la fonction",
    pt: "Enviado a outros serviços, apenas quando usa essa função",
  },

  privacy_s2_a: {
    en: "AI reflections and summaries: the text you write is sent to an AI provider (Google Gemini, with Anthropic as a backup) to write a response.",
    fr: "Réflexions et résumés par IA : le texte que vous écrivez est envoyé à un fournisseur d'IA (Google Gemini, avec Anthropic en secours) pour rédiger une réponse.",
    pt: "Reflexões e resumos de IA: o texto que escreve é enviado a um fornecedor de IA (Google Gemini, com Anthropic como reserva) para escrever uma resposta.",
  },
  privacy_s2_b: {
    en: "Spoken narration: the text being read aloud is sent to ElevenLabs to create the audio.",
    fr: "Narration audio : le texte lu à voix haute est envoyé à ElevenLabs pour créer l'audio.",
    pt: "Narração em áudio: o texto lido em voz alta é enviado à ElevenLabs para criar o áudio.",
  },
  privacy_s2_c: {
    en: "Voice note transcripts: your recording is sent to ElevenLabs to turn it into text.",
    fr: "Transcription des notes vocales : votre enregistrement est envoyé à ElevenLabs pour être transformé en texte.",
    pt: "Transcrição de notas de voz: a sua gravação é enviada à ElevenLabs para ser transcrita.",
  },
  privacy_s2_d: {
    en: "We do not add your name or email to these requests, because the app has no accounts. Photos stay on your device.",
    fr: "Nous n'ajoutons ni votre nom ni votre e-mail à ces requêtes, car l'application n'a pas de comptes. Les photos restent sur votre appareil.",
    pt: "Não adicionamos o seu nome nem o seu e-mail a esses pedidos, porque o app não tem contas. As fotos ficam no seu dispositivo.",
  },
  privacy_s2_e: {
    en: "Today's Edit weather: only if you have allowed location for this site, your approximate position is sent to Open-Meteo to fetch the forecast. It is not stored.",
    fr: "Météo de la Sélection du Jour : seulement si vous avez autorisé la localisation pour ce site, votre position approximative est envoyée à Open-Meteo pour obtenir les prévisions. Elle n'est pas conservée.",
    pt: "Meteorologia da Seleção de Hoje: apenas se permitiu a localização para este site, a sua posição aproximada é enviada à Open-Meteo para obter a previsão. Não é guardada.",
  },
  privacy_s2_f: {
    en: "Passing the coat on: your name, note and stamps travel inside the link you send. They are not stored on a server, but anyone who has the link can read them.",
    fr: "Transmettre le manteau : votre nom, votre mot et vos tampons voyagent dans le lien que vous envoyez. Ils ne sont pas stockés sur un serveur, mais toute personne ayant le lien peut les lire.",
    pt: "Passar o casaco adiante: o seu nome, nota e carimbos viajam dentro do link que envia. Não são guardados num servidor, mas quem tiver o link pode lê-los.",
  },
  privacy_s2_g: {
    en: "The waitlist: if you join, we keep your email and the piece you named, only to tell you when your passport is ready. They are stored with Upstash, our database provider. Write to hello@wornwith.care and we'll delete them.",
    fr: "La liste d'attente : si vous la rejoignez, nous gardons votre e-mail et la pièce citée, uniquement pour vous prévenir quand votre passeport est prêt. Ils sont stockés chez Upstash, notre fournisseur de base de données. Écrivez à hello@wornwith.care et nous les supprimerons.",
    pt: "A lista de espera: se entrar, guardamos o seu e-mail e a peça que referiu, apenas para o avisar quando o passaporte estiver pronto. Ficam guardados na Upstash, o nosso fornecedor de base de dados. Escreva para hello@wornwith.care e apagamo-los.",
  },
  privacy_s2_h: {
    en: "Apple Wallet: the pass is made when you ask for it, from the coat's details and your wear count. Nothing about you is kept.",
    fr: "Apple Wallet : le pass est créé à la demande, à partir des informations du manteau et du nombre de fois porté. Rien vous concernant n'est conservé.",
    pt: "Apple Wallet: o passe é criado quando o pede, a partir dos dados do casaco e do número de usos. Nada sobre si é guardado.",
  },
  privacy_s5_title: {
    en: "Counted anonymously, and nothing else",
    fr: "Compté anonymement, et rien d'autre",
    pt: "Contado anonimamente, e nada mais",
  },
  privacy_s5_a: {
    en: "Visits are counted with Vercel Web Analytics and PostHog: page views, broad device and country, and a few anonymous steps such as which chapters were opened. No cookies, no session recordings, nothing you type, and nothing that identifies you. Do Not Track is respected.",
    fr: "Les visites sont comptées avec Vercel Web Analytics et PostHog : pages vues, type d'appareil et pays, et quelques étapes anonymes comme les chapitres ouverts. Ni cookies, ni enregistrement de session, rien de ce que vous écrivez, et rien qui vous identifie. Le signal Do Not Track est respecté.",
    pt: "As visitas são contadas com o Vercel Web Analytics e o PostHog: páginas vistas, tipo de dispositivo e país, e alguns passos anónimos, como os capítulos abertos. Sem cookies, sem gravação de sessões, nada do que escreve e nada que o identifique. O sinal Do Not Track é respeitado.",
  },
  privacy_s5_b: {
    en: "Fonts and images are served from this site. Opening the passport doesn't contact Google or any other third party.",
    fr: "Les polices et les images sont servies par ce site. Ouvrir le passeport ne contacte ni Google ni aucun autre tiers.",
    pt: "As fontes e imagens são servidas por este site. Abrir o passaporte não contacta a Google nem qualquer outro terceiro.",
  },

  privacy_s3_title: {
    en: "Your control",
    fr: "Votre contrôle",
    pt: "O seu controlo",
  },
  privacy_s3_a: {
    en: "You can delete your items inside the app, or clear this site's data in your browser, at any time.",
    fr: "Vous pouvez supprimer vos éléments dans l'application, ou effacer les données de ce site dans votre navigateur, à tout moment.",
    pt: "Pode eliminar os seus itens no app, ou limpar os dados deste site no navegador, a qualquer momento.",
  },
  privacy_s3_b: {
    en: "We do not sell your data.",
    fr: "Nous ne vendons pas vos données.",
    pt: "Não vendemos os seus dados.",
  },
  privacy_s3_c: {
    en: "Worn With Care is an early release. Do not enter anything you would not want processed by the services above.",
    fr: "Worn With Care est une première version. N'entrez rien que vous ne voudriez pas voir traité par les services ci-dessus.",
    pt: "A Worn With Care é uma primeira versão. Não introduza nada que não queira que seja processado pelos serviços acima.",
  },
  privacy_s4_title: {
    en: "Limits to know about",
    fr: "Limites à connaître",
    pt: "Limites que deve conhecer",
  },
  privacy_s4_a: {
    en: "Worn With Care does not encrypt what it stores on your device.",
    fr: "Worn With Care ne chiffre pas ce qu'il enregistre sur votre appareil.",
    pt: "A Worn With Care não encripta o que guarda no seu dispositivo.",
  },
  privacy_s4_b: {
    en: "There are no accounts or cloud backups, so a lost device or a cleared browser means lost data.",
    fr: "Il n'y a ni comptes ni sauvegardes dans le cloud : un appareil perdu ou un navigateur vidé signifie des données perdues.",
    pt: "Não há contas nem backups na nuvem: um dispositivo perdido ou um navegador limpo significa dados perdidos.",
  },
  privacy_closing_quote: { en: "Kept simple, and kept on your device.", fr: "Simple, et gardé sur votre appareil.", pt: "Simples, e guardado no seu dispositivo." },

  terms_eyebrow: { en: "Terms", fr: "Conditions", pt: "Termos" },
  terms_title: {
    en: "Simple terms for an early prototype.",
    fr: "Des conditions simples pour un premier prototype.",
    pt: "Termos simples para um primeiro protótipo.",
  },
  terms_subtitle: {
    en: "Worn With Care is an independent prototype. By using it, you agree to keep what you add accurate, and to treat the passport as a guide, not a guarantee.",
    fr: "Worn With Care est un prototype indépendant. En l'utilisant, vous acceptez de garder exact ce que vous ajoutez, et de considérer le passeport comme un guide, pas une garantie.",
    pt: "A Worn With Care é um protótipo independente. Ao usá-lo, aceita manter correto o que acrescenta e tratar o passaporte como um guia, não como uma garantia.",
  },
  terms_section1_title: {
    en: "Your record",
    fr: "Votre dossier",
    pt: "O seu registo",
  },
  terms_ownership_edit: { en: "Edit", fr: "Modifier", pt: "Editar" },
  terms_ownership_update: { en: "Update", fr: "Mettre à jour", pt: "Atualizar" },
  terms_ownership_transfer: { en: "Transfer ownership", fr: "Transférer la propriété", pt: "Transferir a propriedade" },
  terms_ownership_note: {
    en: "You can edit, update or pass on the coat's record at any time. It is a personal record, not legal proof of ownership.",
    fr: "Vous pouvez modifier, mettre à jour ou transmettre le dossier du manteau à tout moment. C'est un dossier personnel, pas une preuve légale de propriété.",
    pt: "Pode editar, atualizar ou passar o registo do casaco a qualquer momento. É um registo pessoal, não uma prova legal de propriedade.",
  },
  terms_section2_title: { en: "Product Information", fr: "Informations sur le Produit", pt: "Informações do Produto" },
  terms_product_info: {
    en: "Product, supply chain and sustainability figures are illustrative examples, not certified claims. COS is not affiliated with this project. AI answers and reflections can be wrong, so check anything important.",
    fr: "Les chiffres sur le produit, la chaîne d'approvisionnement et la durabilité sont des exemples illustratifs, pas des allégations certifiées. COS n'est pas associée à ce projet. Les réponses et réflexions de l'IA peuvent se tromper : vérifiez tout ce qui compte.",
    pt: "Os números do produto, da cadeia de abastecimento e da sustentabilidade são exemplos ilustrativos, não alegações certificadas. A COS não está associada a este projeto. As respostas e reflexões da IA podem estar erradas, por isso confirme o que for importante.",
  },
  terms_section3_title: { en: "User Content", fr: "Contenu de l'Utilisateur", pt: "Conteúdo do Utilizador" },
  terms_user_content: {
    en: "Your photos, notes and wardrobe stay yours, on your device unless you sign in to sync.",
    fr: "Vos photos, notes et garde-robe restent à vous, sur votre appareil sauf si vous synchronisez.",
    pt: "As suas fotos, notas e guarda-roupa continuam seus, no seu dispositivo salvo se sincronizar.",
  },


  terms_section4_title: { en: "Availability", fr: "Disponibilité", pt: "Disponibilidade" },
  terms_availability: {
    en: "This is an early release. Features may change, and the site may sometimes be unavailable.",
    fr: "C'est une première version. Les fonctionnalités peuvent changer et le site peut parfois être indisponible.",
    pt: "Esta é uma primeira versão. As funcionalidades podem mudar e o site pode, por vezes, estar indisponível.",
  },
  terms_closing_quote: { en: "Built for today. Designed for the future.", fr: "Conçu pour aujourd'hui. Pensé pour l'avenir.", pt: "Construído para hoje. Pensado para o futuro." },

  footer_accessibility: { en: "Accessibility", fr: "Accessibilité", pt: "Acessibilidade" },
  footer_release_notes: { en: "Release Notes", fr: "Notes de Version", pt: "Notas de Versão" },
  footer_social_impact: { en: "Social Impact", fr: "Impact social", pt: "Impacto social" },
  footer_dpp_pilot: { en: "EU DPP Pilot", fr: "Pilote PNP de l'UE", pt: "Piloto PDP da UE" },
  footer_about_passport: { en: "About this Passport", fr: "À propos de ce Passeport", pt: "Sobre este Passaporte" },

  about_passport_eyebrow: { en: "About this Passport", fr: "À propos de ce Passeport", pt: "Sobre este Passaporte" },
  about_passport_title: { en: "A living record of craftsmanship.", fr: "Un registre vivant du savoir-faire.", pt: "Um registo vivo do artesanato." },
  about_passport_p1: {
    en: "This Digital Product Passport brings together product information, ownership history, care guidance, repair records and lifecycle information to help extend the life of every garment.",
    fr: "Ce passeport numérique réunit des informations produit, l'historique de propriété, des conseils d'entretien, des registres de réparation et des informations sur le cycle de vie, afin de prolonger la vie de chaque vêtement.",
    pt: "Este Passaporte Digital do Produto reúne informações do produto, histórico de propriedade, orientações de cuidado, registos de reparação e informações de ciclo de vida para ajudar a prolongar a vida de cada peça.",
  },
  about_passport_p2: {
    en: "Information may be provided by the brand, manufacturing partners and the garment owner, evolving as new information becomes available throughout the product's lifetime.",
    fr: "Les informations peuvent être fournies par la marque, les partenaires de fabrication et le propriétaire du vêtement, évoluant à mesure que de nouvelles informations deviennent disponibles tout au long de la vie du produit.",
    pt: "As informações podem ser fornecidas pela marca, parceiros de fabrico e pelo proprietário da peça, evoluindo à medida que novas informações se tornam disponíveis ao longo da vida do produto.",
  },
  about_passport_p3: {
    en: "Designed with emerging Digital Product Passport standards in mind. Worn With Care does not claim compliance with any standard or interoperability with other services.",
    fr: "Conçu en tenant compte des normes émergentes de passeport numérique. Worn With Care ne revendique aucune conformité à une norme ni interopérabilité avec d'autres services.",
    pt: "Feito com os padrões emergentes de Passaporte Digital do Produto em mente. A Worn With Care não alega conformidade com nenhum padrão nem interoperabilidade com outros serviços.",
  },
  about_passport_p4: {
    en: "Worn With Care is an independent prototype by Elizabeth Xu. The COS Black Wool Funnel-Neck Coat is used only as an example garment. COS is not affiliated with this project and has not endorsed it, and all product, supply chain and sustainability values shown are illustrative.",
    fr: "Worn With Care est un prototype indépendant créé par Elizabeth Xu. Le manteau en laine noire à col cheminée COS n'est utilisé que comme vêtement d'exemple. COS n'est pas affilié à ce projet et ne l'a pas approuvé, et toutes les valeurs de produit, de chaîne d'approvisionnement et de durabilité affichées sont illustratives.",
    pt: "Worn With Care é um protótipo independente de Elizabeth Xu. O casaco de lã preta com gola funil COS é usado apenas como peça de exemplo. A COS não é afiliada a este projeto nem o endossou, e todos os valores de produto, cadeia de suprimentos e sustentabilidade exibidos são ilustrativos.",
  },

  data_sources_title: { en: "Data Sources", fr: "Sources de Données", pt: "Fontes de Dados" },
  data_source_brand_label: {
    en: "Brand-Provided Data",
    fr: "Données fournies par la marque",
    pt: "Dados fornecidos pela marca",
  },
  data_source_manufacturing_label: {
    en: "Manufacturer-Provided Data",
    fr: "Données fournies par le fabricant",
    pt: "Dados fornecidos pelo fabricante",
  },
  data_source_owner_label: { en: "Owner Contributions", fr: "Contributions du Propriétaire", pt: "Contribuições do Proprietário" },
  data_source_updated_label: { en: "Last Updated", fr: "Dernière Mise à Jour", pt: "Última Atualização" },
  about_passport_last_updated_value: { en: "December 2026", fr: "décembre 2026", pt: "dezembro de 2026" },
  data_source_verified_value: {
    en: "Not yet confirmed",
    fr: "Non confirmé",
    pt: "Por confirmar",
  },
  data_source_active_value: { en: "Active", fr: "Actif", pt: "Ativo" },

  data_confidence_title: { en: "Data Confidence", fr: "Fiabilité des Données", pt: "Confiabilidade dos Dados" },
  confidence_verified_title: {
    en: "Brand and manufacturer provided",
    fr: "Fourni par la marque et le fabricant",
    pt: "Fornecido pela marca e pelo fabricante",
  },
  confidence_verified_desc: {
    en: "Product, material and supply chain details supplied by the brand or manufacturer. Not yet confirmed by the brand for this coat.",
    fr: "Détails du produit, des matériaux et de la chaîne d'approvisionnement fournis par la marque ou le fabricant. Pas encore confirmés par la marque pour ce manteau.",
    pt: "Detalhes do produto, dos materiais e da cadeia de abastecimento fornecidos pela marca ou pelo fabricante. Ainda não confirmados pela marca para este casaco.",
  },
  confidence_estimated_title: { en: "Estimated", fr: "Estimé", pt: "Estimado" },
  confidence_estimated_desc: {
    en: "Calculated sustainability metrics based on available product data. Estimates are not measurements.",
    fr: "Indicateurs de durabilité calculés à partir des données produit disponibles. Les estimations ne sont pas des mesures.",
    pt: "Métricas de sustentabilidade calculadas com base nos dados disponíveis do produto. Estimativas não são medições.",
  },
  confidence_owner_title: { en: "Owner Contributed", fr: "Contribué par le Propriétaire", pt: "Contribuído pelo Proprietário" },
  confidence_owner_desc: {
    en: "Ownership history, wear, care and repair records.",
    fr: "Historique de propriété, usure, entretien et registres de réparation.",
    pt: "Histórico de propriedade, uso, cuidado e registos de reparação.",
  },
  confidence_illustrative_title: {
    en: "Example values",
    fr: "Valeurs d'exemple",
    pt: "Valores de exemplo",
  },
  confidence_illustrative_desc: {
    en: "Set as an example until the brand provides its own. They do not describe a real audit.",
    fr: "Indiquées à titre d'exemple en attendant celles de la marque. Elles ne décrivent pas un vrai audit.",
    pt: "Indicados como exemplo até a marca fornecer os seus. Não descrevem uma auditoria real.",
  },

  passport_sharing_title: { en: "Passport Sharing", fr: "Partage du Passeport", pt: "Partilha do Passaporte" },
  sharing_pdf_title: { en: "Editorial PDF", fr: "PDF Éditorial", pt: "PDF Editorial" },
  sharing_pdf_desc: {
    en: "A printable copy of the passport, a few pages long.",
    fr: "Une copie imprimable du passeport, en quelques pages.",
    pt: "Uma cópia do passaporte para imprimir, com poucas páginas.",
  },
  sharing_qr_title: { en: "QR code", fr: "Code QR", pt: "Código QR" },
  sharing_qr_desc: {
    en: "Scan to open the passport on another device.",
    fr: "Scannez pour ouvrir le passeport sur un autre appareil.",
    pt: "Digitalize para abrir o passaporte noutro dispositivo.",
  },
  sharing_link_title: { en: "Digital Passport Link", fr: "Lien du Passeport Numérique", pt: "Link do Passaporte Digital" },
  sharing_link_desc: {
    en: "Always reflects the latest version of this passport.",
    fr: "Reflète toujours la dernière version de ce passeport.",
    pt: "Sempre reflete a versão mais recente deste passaporte.",
  },
  about_passport_closing: { en: "Crafted to last. Designed to evolve.", fr: "Conçu pour durer. Pensé pour évoluer.", pt: "Feito para durar. Pensado para evoluir." },

  share_sheet_title: { en: "Send it somewhere lovely", fr: "Envoyez-le quelque part de beau", pt: "Envie-o para um bom lugar" },
  share_pass_on: { en: "Pass it on", fr: "Le transmettre", pt: "Passar adiante" },
  share_sheet_subtitle: { en: "A link, a code to scan, or a printed copy. The passport always opens at its latest version.", fr: "Un lien, un code à scanner ou une copie imprimée. Le passeport s'ouvre toujours à sa dernière version.", pt: "Uma ligação, um código para digitalizar ou uma cópia impressa. O passaporte abre sempre na versão mais recente." },
  share_sheet_pdf_desc: { en: "A beautifully formatted passport suitable for printing or sharing.", fr: "Un passeport joliment mis en forme, adapté à l'impression ou au partage.", pt: "Um passaporte cuidadosamente paginado, adequado para impressão ou partilha." },
  share_sheet_pdf_action: { en: "Save PDF", fr: "Enregistrer en PDF", pt: "Guardar PDF" },
  pdf_preparing_label: { en: "Preparing…", fr: "Préparation…", pt: "A preparar…" },
  pdf_ready_label: { en: "Saved", fr: "Enregistré", pt: "Guardado" },
  pdf_error_label: { en: "Try again", fr: "Réessayer", pt: "Tentar de novo" },
  share_sheet_qr_desc: { en: "Scan to open this passport on another device.", fr: "Scannez pour ouvrir ce passeport sur un autre appareil.", pt: "Digitalize para abrir este passaporte noutro dispositivo." },
  share_sheet_qr_action: { en: "Generate QR Code", fr: "Générer le Code QR", pt: "Gerar Código QR" },
  share_sheet_link_desc: {
    en: "Always points to the latest version.",
    fr: "Pointe toujours vers la dernière version.",
    pt: "Sempre aponta para a versão mais recente.",
  },
  share_sheet_link_action: { en: "Copy link", fr: "Copier le lien", pt: "Copiar ligação" },
  share_sheet_footer_note: {
    en: "A plain link carries nothing about you. A note carries only what you write and choose to include.",
    fr: "Un simple lien ne dit rien de vous. Un mot ne contient que ce que vous écrivez et choisissez d'inclure.",
    pt: "Uma ligação simples não leva nada sobre si. Uma nota leva apenas o que escrever e escolher incluir.",
  },
  cancel_label: { en: "Cancel", fr: "Annuler", pt: "Cancelar" },
  link_copied_confirmation: { en: "Link copied", fr: "Lien copié", pt: "Ligação copiada" },
  scan_qr_hint: { en: "Scan to open on another device", fr: "Scannez pour ouvrir sur un autre appareil", pt: "Digitalize para abrir noutro dispositivo" },

  accessibility_eyebrow: { en: "Accessibility", fr: "Accessibilité", pt: "Acessibilidade" },
  accessibility_title: { en: "Designed to be inclusive.", fr: "Conçu pour être inclusif.", pt: "Feito para ser inclusivo." },
  accessibility_subtitle: {
    en: "wornwith.care is designed so everyone can experience and care for their wardrobe with confidence. Accessibility is considered throughout every interaction.",
    fr: "wornwith.care est conçu pour que chacun puisse découvrir et entretenir sa garde-robe en toute confiance. L'accessibilité est prise en compte dans chaque interaction.",
    pt: "wornwith.care é feito para que todos possam experimentar e cuidar do seu guarda-roupa com confiança. A acessibilidade é considerada em cada interação.",
  },
  accessibility_section1_title: { en: "Inclusive Design", fr: "Conception Inclusive", pt: "Design Inclusivo" },
  a11y_high_contrast: { en: "High-contrast typography", fr: "Typographie à fort contraste", pt: "Tipografia de alto contraste" },
  a11y_clear_nav: { en: "Clear navigation", fr: "Navigation claire", pt: "Navegação clara" },
  a11y_responsive: { en: "Responsive layouts", fr: "Mises en page responsives", pt: "Layouts responsivos" },
  a11y_keyboard: { en: "Keyboard accessibility", fr: "Accessibilité au clavier", pt: "Acessibilidade por teclado" },
  a11y_screen_reader: { en: "Screen reader compatibility", fr: "Compatibilité avec les lecteurs d'écran", pt: "Compatibilidade com leitores de ecrã" },
  a11y_reduced_motion: { en: "Reduced motion support", fr: "Prise en charge des animations réduites", pt: "Suporte a movimento reduzido" },
  a11y_readable_type: { en: "Readable typography", fr: "Typographie lisible", pt: "Tipografia legível" },
  a11y_color_contrast: { en: "Accessible color contrast", fr: "Contraste de couleurs accessible", pt: "Contraste de cores acessível" },
  accessibility_section2_title: { en: "Motion", fr: "Mouvement", pt: "Movimento" },
  accessibility_motion_text: {
    en: "Users who prefer reduced motion automatically receive simplified transitions while preserving the experience.",
    fr: "Les utilisateurs préférant des animations réduites reçoivent automatiquement des transitions simplifiées, sans compromettre l'expérience.",
    pt: "Utilizadores que preferem movimento reduzido recebem automaticamente transições simplificadas, preservando a experiência.",
  },
  accessibility_section3_title: { en: "Continuous Improvements", fr: "Améliorations Continues", pt: "Melhorias Contínuas" },
  accessibility_improvements_text: {
    en: "Each release is checked with automated tests against WCAG 2.2 AA in English, French and Portuguese, and by keyboard. This is not a formal audit. If something is hard to use, write to hello@wornwith.care.",
    fr: "Chaque version est vérifiée par des tests automatisés selon les WCAG 2.2 AA en anglais, en français et en portugais, et au clavier. Ce n'est pas un audit formel. Si quelque chose est difficile à utiliser, écrivez à hello@wornwith.care.",
    pt: "Cada versão é verificada com testes automáticos segundo as WCAG 2.2 AA em inglês, francês e português, e com o teclado. Não é uma auditoria formal. Se algo for difícil de usar, escreva para hello@wornwith.care.",
  },
  accessibility_closing_quote: {
    en: "Beautiful experiences should be accessible to everyone.",
    fr: "Les belles expériences devraient être accessibles à tous.",
    pt: "Experiências bonitas devem ser acessíveis a todos.",
  },

  release_notes_eyebrow: { en: "Release Notes", fr: "Notes de Version", pt: "Notas de Versão" },
  release_notes_title: { en: "Edition 1.0", fr: "Édition 1.0", pt: "Edição 1.0" },
  release_notes_subtitle: {
    en: "The first complete Digital Product Passport experience, designed to celebrate craftsmanship, transparency, and longevity.",
    fr: "La première expérience complète de passeport numérique, conçue pour célébrer le savoir-faire, la transparence et la longévité.",
    pt: "A primeira experiência completa de Passaporte Digital do Produto, feita para celebrar o artesanato, a transparência e a longevidade.",
  },
  release_notes_date: { en: "July 2026", fr: "Juillet 2026", pt: "Julho de 2026" },
  release_notes_version: { en: "Version 1.0 • Build 2026.1", fr: "Version 1.0 • Build 2026.1", pt: "Versão 1.0 • Build 2026.1" },
  whats_new_title: { en: "What's New", fr: "Nouveautés", pt: "Novidades" },

  rn12_title: { en: "Edition 1.2", fr: "Édition 1.2", pt: "Edição 1.2" },
  rn12_date: { en: "December 2026", fr: "Décembre 2026", pt: "Dezembro de 2026" },
  rn12_version: { en: "Version 1.2", fr: "Version 1.2", pt: "Versão 1.2" },
  rn12_subtitle: {
    en: "The coat now answers you, every chapter has its own address, and the passport's record is ready to be signed.",
    fr: "Le manteau vous répond, chaque chapitre a sa propre adresse, et le dossier du passeport est prêt à être signé.",
    pt: "O casaco agora responde, cada capítulo tem o seu próprio endereço e o registo do passaporte está pronto para ser assinado.",
  },
  rn12_ask_title: { en: "Ask the Coat", fr: "Demandez au Manteau", pt: "Pergunte ao Casaco" },
  rn12_ask_1: { en: "Ask anything by text or voice, and the coat answers from its own passport", fr: "Posez une question par écrit ou à voix haute, et le manteau répond à partir de son propre passeport", pt: "Pergunte qualquer coisa por texto ou voz, e o casaco responde a partir do próprio passaporte" },
  rn12_ask_2: { en: "Answers spoken in the coat's own voice, the same on every replay", fr: "Des réponses dites avec la voix du manteau, identiques à chaque écoute", pt: "Respostas faladas com a voz do casaco, iguais a cada repetição" },
  rn12_ask_3: { en: "A short conversation, with what to ask next", fr: "Une courte conversation, avec la prochaine question à poser", pt: "Uma conversa curta, com sugestões do que perguntar a seguir" },
  rn12_listening_title: { en: "The Listening Room", fr: "La Salle d'Écoute", pt: "A Sala de Escuta" },
  rn12_listening_1: { en: "Music to match the coat's mood, opened in Spotify", fr: "Une musique accordée à l'humeur du manteau, à ouvrir dans Spotify", pt: "Música no clima do casaco, para abrir no Spotify" },
  rn12_listening_2: { en: "Its own link in each language", fr: "Son propre lien dans chaque langue", pt: "Um link próprio em cada idioma" },
  rn12_wardrobe_title: { en: "Wardrobe", fr: "Garde-robe", pt: "Guarda-roupa" },
  rn12_wardrobe_1: { en: "Books Read with Outfit, with a shelf on each piece", fr: "Livres lus avec cette tenue, avec une étagère pour chaque pièce", pt: "Livros lidos com este look, com uma estante em cada peça" },
  rn12_wardrobe_2: { en: "Wardrobe and Next Chapter in the menu, and a Contact page", fr: "Garde-robe et Prochain Chapitre dans le menu, et une page Contact", pt: "Guarda-roupa e Próximo Capítulo no menu, e uma página de Contacto" },
  rn12_record_title: { en: "Signed Record", fr: "Dossier Signé", pt: "Registo Assinado" },
  rn12_record_1: { en: "The passport's record, ready to be published on Base", fr: "Le dossier du passeport, prêt à être publié sur Base", pt: "O registo do passaporte, pronto para ser publicado na Base" },
  rn12_record_2: { en: "Verify this passport: check the page against the published record", fr: "Vérifier ce passeport : comparez la page au dossier publié", pt: "Verificar este passaporte: compare a página com o registo publicado" },
  rn12_passport_title: { en: "Passport", fr: "Passeport", pt: "Passaporte" },
  rn12_passport_1: { en: "Every chapter has its own address in your language", fr: "Chaque chapitre a sa propre adresse dans votre langue", pt: "Cada capítulo tem o seu próprio endereço no seu idioma" },
  rn12_passport_2: { en: "A stamp at each stop of the journey", fr: "Un tampon à chaque étape du parcours", pt: "Um carimbo em cada paragem do percurso" },
  rn12_passport_3: { en: "Care reminders for your own calendar", fr: "Des rappels d'entretien pour votre propre agenda", pt: "Lembretes de cuidado para a sua própria agenda" },
  rn12_passport_4: { en: "A story card to share on Instagram", fr: "Une carte à partager en story sur Instagram", pt: "Um cartão para partilhar nos stories do Instagram" },
  rn12_passport_5: { en: "Chapter colors, dark mode and a redesigned Journey timeline", fr: "Couleurs de chapitre, mode sombre et une frise du Parcours repensée", pt: "Cores de capítulo, modo escuro e uma linha do tempo da Percurso redesenhada" },
  rn12_claims_title: { en: "Claims", fr: "Affirmations", pt: "Afirmações" },
  rn12_claims_1: { en: "Audit and chemical claims show a status such as Pending verification, with the evidence needed", fr: "Les affirmations d'audit et de chimie affichent un statut, comme En attente de vérification, avec la preuve requise", pt: "Afirmações de auditoria e químicas mostram um estado, como A aguardar verificação, com a evidência necessária" },
  rn12_claims_2: { en: "A cited reference is shown as cited, not as verified", fr: "Une référence citée est présentée comme citée, pas comme vérifiée", pt: "Uma referência citada aparece como citada, não como verificada" },
  rn12_reliability_title: { en: "Reliability", fr: "Fiabilité", pt: "Confiabilidade" },
  rn12_reliability_1: { en: "AI reflections retry safely and show a clear message if they fail", fr: "Les réflexions IA réessaient en toute sécurité et affichent un message clair en cas d'échec", pt: "As reflexões de IA tentam novamente com segurança e mostram uma mensagem clara se falharem" },
  rn12_reliability_2: { en: "Reflections are labelled as an interpretation, not a verified fact", fr: "Les réflexions sont indiquées comme une interprétation, pas un fait vérifié", pt: "As reflexões são indicadas como interpretação, não como facto verificado" },
  rn12_reliability_3: { en: "Damaged or edited saved data is ignored instead of breaking the app", fr: "Les données enregistrées endommagées ou modifiées sont ignorées au lieu de casser l'application", pt: "Dados guardados danificados ou editados são ignorados em vez de quebrar o aplicação" },
  rn12_sharing_title: { en: "Sharing", fr: "Partage", pt: "Partilha" },
  rn12_sharing_1: { en: "Share links and the printed tag QR use one clean address in your language", fr: "Les liens de partage et le QR de l'étiquette utilisent une seule adresse propre dans votre langue", pt: "Links de partilha e o QR da etiqueta usam um único endereço limpo no seu idioma" },
  rn12_access_title: { en: "Accessibility", fr: "Accessibilité", pt: "Acessibilidade" },
  rn12_access_1: { en: "Higher contrast for small text and larger tap targets", fr: "Contraste plus élevé pour les petits textes et zones de toucher plus grandes", pt: "Maior contraste para textos pequenos e áreas de toque maiores" },
  rn12_access_2: { en: "Clearer names for screen readers on buttons and dialogs", fr: "Noms plus clairs pour les lecteurs d'écran sur les boutons et les boîtes de dialogue", pt: "Nomes mais claros para leitores de ecrã em botões e diálogos" },
  rn12_access_3: { en: "Screen reader labels fully translated into French and Portuguese", fr: "Libellés pour lecteurs d'écran entièrement traduits en français et en portugais", pt: "Rótulos para leitores de ecrã totalmente traduzidos para francês e português" },

  rn11_title: { en: "Edition 1.1", fr: "Édition 1.1", pt: "Edição 1.1" },
  rn11_date: { en: "October 2026", fr: "Octobre 2026", pt: "Outubro de 2026" },
  rn11_version: { en: "Version 1.1", fr: "Version 1.1", pt: "Versão 1.1" },
  rn11_subtitle: {
    en: "Sharper sharing, a passport that opens in your language, and clearer labels on what is illustrative.",
    fr: "Un partage plus net, un passeport qui s'ouvre dans votre langue, et des mentions plus claires sur ce qui est illustratif.",
    pt: "Partilha mais claro, um passaporte que abre no seu idioma e avisos mais claros sobre o que é ilustrativo.",
  },
  rn11_language_title: { en: "Languages and links", fr: "Langues et liens", pt: "Idiomas e links" },
  rn11_language_1: { en: "Your language is part of the web address: wornwith.care/en, /fr and /pt", fr: "Votre langue fait partie de l'adresse web : wornwith.care/en, /fr et /pt", pt: "O seu idioma faz parte do endereço: wornwith.care/en, /fr e /pt" },
  rn11_language_2: { en: "Shared links open the passport in the same language", fr: "Les liens partagés ouvrent le passeport dans la même langue", pt: "Links partilhados abrem o passaporte no mesmo idioma" },
  rn11_language_3: { en: "The live passport is the default on phone and desktop", fr: "Le passeport en direct est l'affichage par défaut sur mobile et ordinateur", pt: "O passaporte ao vivo é a predefinição no telemóvel e no computador" },
  rn11_brand_title: { en: "Brand", fr: "Marque", pt: "Marca" },
  rn11_brand_1: { en: "New icon set for browser tabs and home screens", fr: "Nouveau jeu d'icônes pour les onglets et les écrans d'accueil", pt: "Novo conjunto de ícones para separadores e ecrãs principais" },
  rn11_brand_2: { en: "A share image for link previews", fr: "Une image de partage pour les aperçus de liens", pt: "Uma imagem de partilha para pré-visualizações de links" },
  rn11_passport_title: { en: "Passport", fr: "Passeport", pt: "Passaporte" },
  rn11_passport_1: { en: "Multi-page PDF generated from the live passport", fr: "PDF de plusieurs pages généré à partir du passeport en direct", pt: "PDF de várias páginas gerado a partir do passaporte ao vivo" },
  rn11_passport_2: { en: "Ask anything on the Wardrobe page, with working plus and mic buttons", fr: "Posez une question sur la page Garde-robe, avec boutons plus et micro fonctionnels", pt: "Pergunte qualquer coisa na página Guarda-roupa, com botões de mais e microfone funcionais" },
  rn11_passport_3: { en: "Restored Journey audit labels with a plain note that values are illustrative", fr: "Libellés d'audit du Parcours rétablis avec une note claire indiquant que les valeurs sont illustratives", pt: "Rótulos de auditoria da Percurso restaurados, com aviso claro de que os valores são ilustrativos" },

  rn_editorial_title: { en: "Editorial Storytelling", fr: "Récit Éditorial", pt: "Narrativa Editorial" },
  rn_editorial_1: { en: "Introduced animated Crafted to Last editorial reveal", fr: "Introduction de la révélation éditoriale animée « Conçu pour Durer »", pt: "Introdução da revelação editorial animada Feito para Durar" },
  rn_editorial_2: { en: "Added cinematic Story page animations", fr: "Ajout d'animations cinématographiques à la page Histoire", pt: "Adição de animações cinematográficas à página História" },
  rn_editorial_3: { en: "Enhanced ownership storytelling", fr: "Amélioration du récit de propriété", pt: "Narrativa de propriedade aprimorada" },

  rn_wardrobe_title: { en: "Wardrobe", fr: "Garde-robe", pt: "Guarda-roupa" },
  rn_wardrobe_1: { en: "Editable garment photos", fr: "Photos de vêtements modifiables", pt: "Fotos de peças editáveis" },
  rn_wardrobe_2: { en: "Wardrobe notes", fr: "Notes de garde-robe", pt: "Notas do guarda-roupa" },
  rn_wardrobe_3: { en: "Improved photo management", fr: "Gestion des photos améliorée", pt: "Gerenciamento de fotos aprimorado" },
  rn_wardrobe_4: { en: "Ownership repository", fr: "Registre de propriété", pt: "Repositório de propriedade" },

  rn_care_title: { en: "Care", fr: "Entretien", pt: "Cuidado" },
  rn_care_1: { en: "Simplified luxury editorial layout", fr: "Mise en page éditoriale de luxe simplifiée", pt: "Layout editorial de luxo simplificado" },
  rn_care_2: { en: "Removed placeholder media", fr: "Suppression des médias temporaires", pt: "Remoção de ficheiros multimédia temporários" },
  rn_care_3: { en: "Refined care guidance", fr: "Conseils d'entretien affinés", pt: "Orientação de cuidados refinada" },
  rn_care_4: { en: "Improved interactions", fr: "Interactions améliorées", pt: "Interações aprimoradas" },

  rn_product_title: { en: "Product", fr: "Produit", pt: "Produto" },
  rn_product_1: { en: "Crafted to Last editorial experience", fr: "Expérience éditoriale « Conçu pour Durer »", pt: "Experiência editorial Feito para Durar" },
  rn_product_2: { en: "Improved product details", fr: "Détails produit améliorés", pt: "Detalhes do produto aprimorados" },
  rn_product_3: { en: "Better responsive layouts", fr: "Meilleures mises en page responsives", pt: "Melhores layouts responsivos" },
  rn_product_4: { en: "Enhanced typography", fr: "Typographie améliorée", pt: "Tipografia aprimorada" },

  rn_general_title: { en: "General Improvements", fr: "Améliorations Générales", pt: "Melhorias Gerais" },
  rn_general_1: { en: "Privacy Policy", fr: "Politique de Confidentialité", pt: "Política de Privacidade" },
  rn_general_2: { en: "Terms of Use", fr: "Conditions d'Utilisation", pt: "Termos de Uso" },
  rn_general_3: { en: "Accessibility Statement", fr: "Déclaration d'Accessibilité", pt: "Declaração de Acessibilidade" },
  rn_general_4: { en: "Data refresh notifications", fr: "Notifications d'actualisation des données", pt: "Notificações de atualização de dados" },
  rn_general_5: { en: "Performance improvements", fr: "Améliorations de performance", pt: "Melhorias de desempenho" },
  rn_general_6: { en: "Refined animations", fr: "Animations affinées", pt: "Animações refinadas" },
  rn_general_7: { en: "Improved responsive behaviour", fr: "Comportement responsive amélioré", pt: "Comportamento responsivo aprimorado" },

  release_notes_closing: {
    en: "wornwith.care will continue to evolve alongside every garment, every repair, every memory, and every story yet to come.",
    fr: "wornwith.care continuera d'évoluer aux côtés de chaque vêtement, chaque réparation, chaque souvenir et chaque histoire à venir.",
    pt: "wornwith.care continuará a evoluir juntamente com cada peça, cada reparação, cada memória e cada história ainda por vir.",
  },
  photo_options_title: { en: "Photo", fr: "Photo", pt: "Foto" },
  upload_photo_label: { en: "Upload photo", fr: "Téléverser une photo", pt: "Enviar foto" },
  replace_photo_label: { en: "Replace photo", fr: "Remplacer la photo", pt: "Substituir foto" },
  remove_photo_label: { en: "Remove photo", fr: "Supprimer la photo", pt: "Remover foto" },
  uploading_label: { en: "Uploading…", fr: "Téléversement…", pt: "A enviar…" },
  title_field_label: { en: "Title", fr: "Titre", pt: "Título" },
  description_field_label: { en: "Description", fr: "Description", pt: "Descrição" },
  occasion_field_label: { en: "Occasion", fr: "Occasion", pt: "Ocasião" },
  season_field_label: { en: "Season", fr: "Saison", pt: "Estação" },
  favorite_notes_field_label: { en: "Favourite Outfit Notes", fr: "Notes de Tenue Préférée", pt: "Notas do Look Favorito" },
  occasion_placeholder: { en: "e.g. Weekend, Work, Travel", fr: "ex. Week-end, Travail, Voyage", pt: "ex. Fim de semana, Trabalho, Viagem" },
  season_placeholder: { en: "e.g. Autumn, Winter", fr: "ex. Automne, Hiver", pt: "ex. Outono, Inverno" },
  reading_field_label: { en: "Books Read with Outfit", fr: "Livres lus avec cette tenue", pt: "Livros lidos com este look" },
  reading_placeholder: { en: "e.g. Normal People, The Secret History", fr: "ex. Normal People, Le Maître des illusions", pt: "ex. Pessoas Normais, A História Secreta" },
  reading_log_placeholder: { en: "What were you reading? (optional)", fr: "Que lisiez-vous\u00a0? (facultatif)", pt: "O que estava a ler? (opcional)" },
  a11y_reading_shelf: { en: "Books read with this outfit", fr: "Livres lus avec cette tenue", pt: "Livros lidos com este look" },
  favorite_notes_placeholder: { en: "What made this outfit work?", fr: "Qu'est-ce qui a rendu cette tenue réussie ?", pt: "O que fez essa combinação funcionar?" },

  ownership_record_title: { en: "Ownership Record", fr: "Registre de Propriété", pt: "Registo de Propriedade" },
  ownership_record_subtitle: {
    en: "A private, persistent record of this garment's provenance, yours to complete over time.",
    fr: "Un registre privé et permanent de la provenance de ce vêtement, à compléter au fil du temps.",
    pt: "Um registo privado e permanente da proveniência desta peça, para completar ao longo do tempo.",
  },
  field_owner: { en: "Owner", fr: "Propriétaire", pt: "Proprietário" },
  field_purchase_date: { en: "Purchase Date", fr: "Date d'Achat", pt: "Data de Compra" },
  field_purchase_location: { en: "Purchase Location", fr: "Lieu d'Achat", pt: "Local de Compra" },
  field_purchase_price: { en: "Purchase Price", fr: "Prix d'Achat", pt: "Preço de Compra" },
  field_original_retailer: { en: "Original Retailer", fr: "Détaillant d'Origine", pt: "Varejista Original" },
  field_condition: { en: "Condition", fr: "État", pt: "Condição" },
  field_repair_history: { en: "Repair History", fr: "Historique des Réparations", pt: "Histórico de Reparações" },
  field_wear_count: { en: "Wear Count", fr: "Nombre de Ports", pt: "Contagem de Usos" },
  field_favorite_memories: { en: "Favourite Memories", fr: "Souvenirs Préférés", pt: "Memórias Favoritas" },
  field_travel_history: { en: "Travel History", fr: "Historique de Voyage", pt: "Histórico de Viagens" },
  field_notes: { en: "Notes", fr: "Notes", pt: "Notas" },
  field_not_added: { en: "Not added yet", fr: "Pas encore ajouté", pt: "Ainda não adicionado" },
  purchase_details_title: { en: "Purchase Details", fr: "Détails d'Achat", pt: "Detalhes da Compra" },
  ownership_narrative_hint: {
    en: "Repairs, memories and travel history build up over time through the moments you save above.",
    fr: "Les réparations, souvenirs et voyages s'accumulent au fil du temps grâce aux moments que vous enregistrez ci-dessus.",
    pt: "Reparações, memórias e viagens acumulam-se com o tempo através dos momentos que guarda acima.",
  },

  // Wardrobe
  my_wardrobe: { en: "My Wardrobe", fr: "Ma Garde-robe", pt: "Meu Guarda-roupa" },
  pieces: { en: "pieces", fr: "pièces", pt: "peças" },
  brands: { en: "brands", fr: "marques", pt: "marcas" },
  resold: { en: "resold", fr: "revendues", pt: "revendidas" },
  items_label: { en: "items", fr: "articles", pt: "itens" },
  worn_label: { en: "Worn", fr: "Porté", pt: "Usado" },
  what_is_it: { en: "What is it? e.g. Wool Trench Coat", fr: "Qu'est-ce que c'est ? ex. Trench en laine", pt: "O que é? ex. Trench de lã" },
  memory_placeholder: { en: "The memory: where, when, why it mattered", fr: "Le souvenir : où, quand, pourquoi c'était important", pt: "A memória: onde, quando, porque importou" },
  save_memory: { en: "Save memory", fr: "Enregistrer le souvenir", pt: "Guardar memória" },
  cancel: { en: "Cancel", fr: "Annuler", pt: "Cancelar" },
  log_a_memory: { en: "+ Log a memory", fr: "+ Ajouter un souvenir", pt: "+ Registar uma memória" },
  seed_name_marais: { en: "Black Wool Coat", fr: "Manteau en Laine Noire", pt: "Casaco de Lã Preta" },
  seed_name_silk: { en: "Silk Slip Dress", fr: "Robe Nuisette en Soie", pt: "Vestido Slip de Seda" },
  seed_name_linen: { en: "Linen Trousers", fr: "Pantalon en Lin", pt: "Calças de Linho" },
  seed_note_marais: { en: "March dinner · Paris, New York", fr: "Dîner de mars · Paris, New York", pt: "Jantar de março · Paris, Nova York" },
  seed_note_silk: { en: "June birthday · London", fr: "Anniversaire de juin · Londres", pt: "Aniversário de junho · Londres" },
  seed_note_linen: { en: "Last: Lisbon trip", fr: "Dernière fois : voyage à Lisbonne", pt: "Última vez: viagem a Lisboa" },
  search_placeholder: { en: "Search for journal entry", fr: "Rechercher une entrée de journal", pt: "Buscar uma entrada do diário" },
  clear_filters: { en: "Clear filters", fr: "Effacer les filtres", pt: "Limpar filtros" },
  shown_of: { en: "of", fr: "sur", pt: "de" },
  shown_label: { en: "shown", fr: "affichés", pt: "exibidos" },
  no_entries_match: { en: "No entries match your search.", fr: "Aucune entrée ne correspond à votre recherche.", pt: "Nenhuma entrada corresponde à sua pesquisa." },
  mark_resold: { en: "Mark resold", fr: "Marquer comme revendu", pt: "Marcar como revendido" },
  resold_badge: { en: "✓ Resold", fr: "✓ Revendu", pt: "✓ Revendido" },
  brand_label: { en: "Brand", fr: "Marque", pt: "Marca" },
  logged_label: { en: "Logged", fr: "Enregistré", pt: "Registado" },
  the_memory: { en: "The memory", fr: "Le souvenir", pt: "A memória" },
  remove_from_wardrobe: { en: "Remove from wardrobe", fr: "Retirer de la garde-robe", pt: "Remover do guarda-roupa" },
  wardrobe_empty_title: { en: "Nothing here yet", fr: "Rien ici pour l'instant", pt: "Nada aqui ainda" },
  wardrobe_empty_subtitle: {
    en: "Scan a tag to add the first piece, and the first memory that comes with it.",
    fr: "Scannez une étiquette pour ajouter la première pièce, et le premier souvenir qui l'accompagne.",
    pt: "Digitalize uma etiqueta para adicionar a primeira peça, e a primeira memória que vem com ela.",
  },
  scan_a_tag: { en: "Scan a tag", fr: "Scanner une étiquette", pt: "Escanear uma etiqueta" },
  connection_eyebrow: { en: "Connection", fr: "Connexion", pt: "Conexão" },
  connection_error_title: { en: "Couldn't verify this passport", fr: "Impossible de vérifier ce passeport", pt: "Não foi possível verificar este passaporte" },
  connection_error_subtitle: {
    en: "Check your connection and try again. The garment's story hasn't gone anywhere.",
    fr: "Vérifiez votre connexion et réessayez. L'histoire du vêtement n'a pas disparu.",
    pt: "Verifique a sua ligação e tente novamente. A história da peça não foi a lugar nenhum.",
  },
  not_found_action: { en: "Go to the passport", fr: "Aller au passeport", pt: "Ir para o passaporte" },
  nav_chapters: { en: "Chapters", fr: "Chapitres", pt: "Capítulos" },
  nav_previous: { en: "Previous", fr: "Précédent", pt: "Anterior" },
  nav_next: { en: "Next", fr: "Suivant", pt: "Seguinte" },
  map_offline: { en: "The map needs a connection.", fr: "La carte a besoin d'une connexion.", pt: "O mapa precisa de ligação à internet." },
  try_again: { en: "Try again", fr: "Réessayer", pt: "Tentar novamente" },
  not_found_title: { en: "No passport found", fr: "Aucun passeport trouvé", pt: "Nenhum passaporte encontrado" },
  not_found_subtitle: {
    en: "This code doesn't match a garment we know. Rescan the tag, or check the link.",
    fr: "Ce code ne correspond à aucun vêtement connu. Rescannez l'étiquette ou vérifiez le lien.",
    pt: "Este código não corresponde a nenhuma peça conhecida. Reescaneie a etiqueta ou verifique o link.",
  },
  location_error_eyebrow: { en: "Ready to pass it on", fr: "Prêt à le transmettre", pt: "Pronto para repassar" },
  location_error_title: { en: "Location isn't available", fr: "Position non disponible", pt: "Localização não disponível" },
  location_error_subtitle: {
    en: "Enter a city or postcode instead, and we'll find a tailor or donation point nearby.",
    fr: "Entrez plutôt une ville ou un code postal, et nous trouverons un tailleur ou un point de don à proximité.",
    pt: "Em vez disso, digite uma cidade ou CEP, e encontraremos um costureiro ou ponto de doação próximo.",
  },
  city_postcode: { en: "City or postcode", fr: "Ville ou code postal", pt: "Cidade ou CEP" },
  photo_added_hint: { en: "Photo added, tap to change", fr: "Photo ajoutée, touchez pour changer", pt: "Foto adicionada, toque para alterar" },
  generating_reflection: { en: "Generating a reflection…", fr: "Génération d'une réflexion…", pt: "A gerar uma reflexão…" },
  reflection_failed: { en: "Couldn't generate a reflection, try again", fr: "Impossible de générer une réflexion, réessayer", pt: "Não foi possível gerar uma reflexão, tentar novamente" },
  generate_reflection: { en: "Generate a reflection", fr: "Générer une réflexion", pt: "Gerar uma reflexão" },
  add_photo_hint: { en: "Add a photo (optional)", fr: "Ajouter une photo (facultatif)", pt: "Adicionar uma foto (opcional)" },
  search_button: { en: "Search", fr: "Rechercher", pt: "Buscar" },
  back_button: { en: "Back", fr: "Retour", pt: "Voltar" },
};

export type TranslationKey = keyof typeof dict;

const LOCALE_MAP: Record<Lang, string> = { en: "en-US", fr: "fr-FR", pt: "pt-PT" };

const LanguageContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
  locale: string;
}>({
  lang: "en",
  setLang: () => {},
  t: (key) => dict[key]?.en ?? String(key),
  locale: "en-US",
});

// The language lives in the URL (wornwith.care/en, /fr, /pt) so a link always
// opens in the right language. Order: URL, then the last saved choice, then English.
// The pure parts live in ./langUrl so they can be tested on their own.
function langFromPath(): Lang | null {
  return langFromPathname(window.location.pathname);
}

function writeLangToUrl(l: Lang, mode: "push" | "replace") {
  const { pathname, search, hash } = window.location;
  const next = localizedUrl(l, { pathname, search, hash });
  if (next === `${pathname}${search}${hash}`) return;
  try {
    // Keep the screen the visitor is on (LiveApp stores it in the state).
    if (mode === "push") window.history.pushState(window.history.state, "", next);
    else window.history.replaceState(window.history.state, "", next);
  } catch {
    // ignore
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const fromUrl = langFromPath();
    if (fromUrl) return fromUrl;
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Lang;
      return isLang(saved) ? saved : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    // Keep the address bar in step (adds /en on first load without a new history entry).
    writeLangToUrl(lang, "replace");
    document.documentElement.lang = lang;
  }, [lang]);

  // Back and forward between language URLs.
  useEffect(() => {
    const onPop = () => {
      const l = langFromPath();
      if (l) setLangState(l);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const setLang = (l: Lang) => {
    if (l !== lang) track({ event: "language_changed", language: l });
    writeLangToUrl(l, "push");
    setLangState(l);
  };
  const t = (key: TranslationKey) => {
    const entry = dict[key];
    if (!entry) {
      // A missing dictionary entry is a real bug (like the accidentally-
      // deleted care_tier_excellent key), but the raw key name (e.g.
      // "care_tier_excellent") must never render as visible copy. Warn
      // loudly in development so it gets caught, fail silently (empty
      // string) in production so a person never sees an implementation
      // detail.
      if (import.meta.env.DEV) {
        console.warn(`[i18n] Missing translation key: "${key}"`);
      }
      return "";
    }
    return entry[lang] ?? entry.en ?? "";
  };
  const locale = LOCALE_MAP[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, locale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

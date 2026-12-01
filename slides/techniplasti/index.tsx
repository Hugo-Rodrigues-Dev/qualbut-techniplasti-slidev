import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  Step,
  Steps,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import { type ReactNode, useEffect, useState } from 'react';
import workshop from './assets/atelier.webp';
import './assets/deck.css';

export const design: DesignSystem = {
  palette: { bg: '#f4f3ec', text: '#102d33', accent: '#00675a' },
  fonts: { display: 'Arial, sans-serif', body: 'Arial, sans-serif' },
  typeScale: { hero: 124, body: 38 },
  radius: 16,
};

export const meta: SlideMeta = {
  title: 'Qualbut pour Techniplasti',
  createdAt: '2026-12-01T13:23:49.941Z',
};

// Une seule famille de transitions : la page sortante reste en place,
// la page entrante apparaît par-dessus avec un léger mouvement.
const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];

// RISE : transition par défaut.
export const transition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

// SETTLE : couverture.
const settle: SlideTransition = {
  duration: 280,
  exit: { duration: 280, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 280,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(12px)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'translateY(0)', filter: 'blur(0)' },
    ],
  },
};

// BLOOM : passage aux diapositives sombres (avantages, conclusion).
const bloom: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'scale(0.97)' },
      { opacity: 1, transform: 'scale(1)' },
    ],
  },
};

// Les animations d'entrée ne jouent que sur la page projetée :
// miniatures, vue d'ensemble, vue présentateur et export restent figés.
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useCountUp(target: number, delay: number, duration: number) {
  const animate = useIsActivePage() && !reducedMotion();
  const [value, setValue] = useState(animate ? 0 : target);
  useEffect(() => {
    if (!animate) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now() + delay;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setValue(target * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, target, delay, duration]);
  return value;
}

const grouped = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

function Count({ to, suffix = '', delay = 0, duration = 1200, format = grouped.format }: {
  to: number;
  suffix?: string;
  delay?: number;
  duration?: number;
  format?: (value: number) => string;
}) {
  const value = useCountUp(to, delay, duration);
  return <>{format(Math.round(value))}{suffix}</>;
}

const chapters = [
  'Contexte et enjeux',
  'Besoins et attentes',
  'Notre analyse',
  'Notre solution',
  'Vos avantages',
  'Qui sommes-nous ?',
];

function Frame({ chapter, title, children, tone = 'paper', label, opens = false }: {
  chapter: number;
  title: string;
  children: ReactNode;
  tone?: 'paper' | 'dark';
  label?: string;
  /** Première diapositive du chapitre : le segment de progression se remplit. */
  opens?: boolean;
}) {
  const { current, total } = useSlidePageNumber();
  const live = useIsActivePage();
  return (
    <main className={`qb-slide qb-${tone}${live ? ' qb-live' : ''}`}>
      <header className="qb-header">
        <p className="qb-label">{label ?? chapters[chapter - 1]}</p>
        <span className="qb-brand">QUALBUT</span>
      </header>
      <h1>{title}</h1>
      <div className="qb-content">{children}</div>
      <footer className="qb-footer" aria-label={`Chapitre ${chapter} sur 6. Diapositive ${current} sur ${total}.`}>
        <div className="qb-progress" aria-hidden="true">
          {chapters.map((name, index) => (
            <i key={name} data-active={index < chapter} data-current={opens && index === chapter - 1} />
          ))}
        </div>
        <span>{String(current).padStart(2, '0')} / {total}</span>
      </footer>
    </main>
  );
}

function Arrow() {
  return <span aria-hidden="true" className="qb-arrow">→</span>;
}

const Cover: Page = () => (
  <main className={`qb-slide qb-dark qb-cover${useIsActivePage() ? ' qb-live' : ''}`}>
    <div className="qb-cover-photo">
      <img src={workshop} alt="Atelier de plasturgie, illustration" />
    </div>
    <div className="qb-cover-copy">
      <span className="qb-brand">QUALBUT</span>
      <div>
        <p className="qb-label">Proposition pour Techniplasti</p>
        <h1>Votre nouvel ERP<br />à Oyonnax</h1>
        <p className="qb-cover-lead">Le jour de la bascule, l’atelier doit pouvoir produire.</p>
      </div>
    </div>
    <span className="qb-image-caption">Illustration</span>
  </main>
);

const Context: Page = () => (
  <Frame chapter={1} opens title="Le nouveau produit change la donne">
    <div className="qb-change">
      <section><span className="qb-label">Aujourd’hui</span><strong>Le site<br />produit</strong></section>
      <div className="qb-bridge"><span>Changement d’ERP</span><Arrow /></div>
      <section className="qb-accent-panel"><span className="qb-label">À Oyonnax</span><strong>Le nouveau<br />produit arrive</strong></section>
    </div>
    <p className="qb-caption">Préserver la continuité de production pendant la transition.</p>
  </Frame>
);

const Expectations: Page = () => (
  <Frame chapter={2} opens title="Ce que vos équipes veulent vérifier">
    <div className="qb-quadrants">
      <section><span className="qb-label">Opérations</span><strong>Suivre le nouveau produit</strong></section>
      <section><span className="qb-label">Équipe projet</span><strong>Couvrir le cahier des charges</strong></section>
      <section><span className="qb-label">DSI</span><strong>Reprendre les données</strong></section>
      <section><span className="qb-label">Achats</span><strong>Maîtriser le coût complet</strong></section>
    </div>
  </Frame>
);

// Le risque est affiché d'emblée ; chaque appui sur → révèle sa preuve.
function CheckRow({ risk, proof }: { risk: string; proof: string }) {
  return (
    <div className="qb-check-row">
      <Steps>
        <strong>{risk}</strong>
        <Step duration={320}><div className="qb-check-proof"><Arrow /><span>{proof}</span></div></Step>
      </Steps>
    </div>
  );
}

const Analysis: Page = () => (
  <Frame chapter={3} opens title="Trois risques, trois preuves">
    <div className="qb-checks">
      <CheckRow risk="Écarts de données" proof="Reprise à blanc" />
      <CheckRow risk="Arrêt des opérations" proof="Retour arrière testé" />
      <CheckRow risk="Dérive du budget" proof="Écarts chiffrés" />
    </div>
  </Frame>
);

const Product: Page = () => (
  <Frame chapter={4} opens title="Les métiers reliés au même ERP">
    <div className="qb-hub">
      <div className="qb-hub-column"><span>Ventes</span><span>Achats</span><span>Finance</span></div>
      <div className="qb-hub-core"><span className="qb-label">Socle intégré</span><strong>ERP Qualbut</strong></div>
      <div className="qb-hub-column"><span>Stocks</span><span>Production</span><span>Pilotage</span></div>
    </div>
    <p className="qb-caption">1 site · 150 utilisateurs ERP simultanés · 50 utilisateurs BI</p>
  </Frame>
);

const Purchase: Page = () => (
  <Frame chapter={4} title="Une demande d’achat, de l’atelier au stock">
    <Steps>
      <div className="qb-purchase-origin">
        <span className="qb-label">Atelier</span>
        <strong>Il manque de la matière</strong>
      </div>
      <Step duration={320}><div className="qb-purchase-node qb-purchase-approve"><span className="qb-label">Achats</span><strong>Budget validé</strong></div></Step>
      <Step duration={320}><div className="qb-purchase-node qb-purchase-order"><span className="qb-label">Achats</span><strong>Commande envoyée</strong></div></Step>
      <Step duration={320}><div className="qb-purchase-node qb-purchase-stock"><span className="qb-label">Magasin</span><strong>Stock mis à jour</strong></div></Step>
    </Steps>
    <div className="qb-purchase-track" aria-hidden="true" />
    <p className="qb-caption">Exemple de circuit à valider avec vos équipes.</p>
  </Frame>
);

const Cutover: Page = () => (
  <Frame chapter={4} title="La recette donne le feu vert">
    <div className="qb-gate">
      <section><span className="qb-label">Tester</span><strong>Reprise à blanc</strong><span>Données rapprochées</span></section>
      <section><span className="qb-label">Répéter</span><strong>Bascule et retour arrière</strong><span>Référents formés</span></section>
      <section className="qb-accent-panel"><span className="qb-label">Décider ensemble</span><strong>Mise en service</strong><span>Assistance au démarrage</span></section>
    </div>
    <p className="qb-caption">Trois mois de maintenance pris en charge après l’installation.</p>
  </Frame>
);

const Timeline: Page = () => (
  <Frame chapter={4} title="Objectif de démarrage à huit mois">
    <div className="qb-timeline">
      <section><strong>Cadrage</strong><i /><span>M1</span></section>
      <section><strong>Intégration</strong><i /><span>M2–M5</span></section>
      <section><strong>Recette</strong><i /><span>M6–M7</span></section>
      <section><strong>Démarrage</strong><i /><span>M8</span></section>
    </div>
    <p className="qb-caption">Planning indicatif depuis la commande, selon vos fenêtres de production.</p>
  </Frame>
);

const investment = {
  components: [
    { name: 'Qualbut', amount: 288_400, color: '#00675a' },
    { name: 'Logiciels partenaires', amount: 205_000, color: '#357d83' },
    { name: 'Serveurs', amount: 40_000, color: '#bf7738' },
    { name: 'Prestations', amount: 286_500, color: '#253e50' },
  ],
  annualMaintenance: 28_840,
};
const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

const Budget: Page = () => {
  const initial = investment.components.reduce((total, item) => total + item.amount, 0);
  const firstYear = initial + 0.75 * investment.annualMaintenance;
  return (
    <Frame chapter={4} title="L’investissement à Oyonnax">
      <div className="qb-price">
        <section><span className="qb-label">12 mois après installation</span><strong><Count to={firstYear} format={euros.format} delay={200} /></strong><span>HT, investissement inclus</span></section>
        <section><span className="qb-label">36 mois après installation</span><strong><Count to={firstYear + 2 * investment.annualMaintenance} format={euros.format} delay={340} /></strong><span>HT, investissement inclus</span></section>
      </div>
      <figure className="qb-budget">
        <figcaption>Investissement initial · {euros.format(initial)} HT</figcaption>
        <div className="qb-budget-chart" aria-hidden="true">
          {investment.components.map(item => <i key={item.name} style={{ flexGrow: item.amount, background: item.color }} />)}
        </div>
        <ul>{investment.components.map(item => <li key={item.name}><i style={{ background: item.color }} />{item.name}</li>)}</ul>
      </figure>
      <p className="qb-caption">Estimation pour un site. Coûts internes et récurrents partenaires à confirmer.</p>
    </Frame>
  );
};

const Advantages: Page = () => (
  <Frame chapter={5} opens title="Ce que vous pourrez tester avec Qualbut" tone="dark">
    <div className="qb-advantages">
      <section><i aria-hidden="true" /><strong>Votre circuit d’achat</strong><span>Sur une demande réelle</span></section>
      <section><i aria-hidden="true" /><strong>Votre reprise de données</strong><span>Sur un jeu d’essai</span></section>
      <section><i aria-hidden="true" /><strong>L’autonomie de vos référents</strong><span>Sur les règles du processus</span></section>
    </div>
  </Frame>
);

const Credibility: Page = () => (
  <Frame chapter={6} opens title="Qualbut, éditeur et intégrateur français">
    <div className="qb-metrics">
      <section><strong><Count to={30} suffix="+" delay={150} /></strong><span>ans d’activité</span></section>
      <section><strong><Count to={500} suffix="+" delay={270} /></strong><span>sites installés</span></section>
      <section><strong><Count to={50_000} delay={390} /></strong><span>utilisateurs</span></section>
    </div>
    <p className="qb-caption">Siège à Lyon et quatre agences en France.</p>
  </Frame>
);

const Close: Page = () => (
  <Frame chapter={6} label="Prochaine étape" title="Fixons l’atelier à Oyonnax" tone="dark">
    <div className="qb-close">
      <div className="qb-duration"><strong><Count to={90} delay={150} duration={1000} /></strong><span>minutes</span></div>
      <div className="qb-close-topics"><span>Un cas métier à démontrer</span><span>Un jeu d’essai à reprendre</span><span>Un périmètre à chiffrer</span></div>
    </div>
    <p className="qb-caption">Pouvons-nous convenir d’une date et des référents à mobiliser&nbsp;?</p>
  </Frame>
);

Cover.transition = settle;
Advantages.transition = bloom;
Close.transition = bloom;

export default [
  Cover, Context, Expectations, Analysis,
  Product, Purchase, Cutover, Timeline,
  Budget, Advantages, Credibility, Close,
] satisfies Page[];

export const notes = [
  `0:00–0:30 · « À Oyonnax, le matin de la bascule, vos équipes doivent pouvoir lancer les ordres de fabrication et compter sur leurs stocks. Comment le vérifier avant de changer d’ERP ? » Donner son prénom et présenter brièvement les personnes qui prennent la parole. « Nous représentons Qualbut, éditeur et intégrateur d’ERP. »`,
  `0:30–1:15 · « Nous vous avons déjà montré le circuit d’achat. Aujourd’hui, nous voulons le replacer dans le projet d’Oyonnax. Le nouveau produit impose de faire évoluer l’outil de gestion pendant que le site continue de produire. Quel flux vous donne aujourd’hui le moins de marge de manœuvre ? » Reformuler en une phrase. Oyonnax peut ensuite servir de référence pour une éventuelle extension.`,
  `1:15–2:00 · Pour vos opérations, rejouons le flux de la commande à la production. Pour l’équipe projet, rapprochons les tests du cahier des charges. Pour la DSI, vérifions les données reprises. Pour les achats, comparons les offres au même périmètre. « Ces critères couvrent-ils votre décision ? »`,
  `2:00–3:05 · Trois appuis sur → : chaque risque, puis sa preuve. Un stock mal repris peut déclencher ou retarder l’achat de matière. Nous proposons un rapprochement des stocks, commandes ouvertes et soldes. Répétons la mise en service et le scénario de retour arrière. Chaque demande hors périmètre est chiffrée avant arbitrage. Passer la parole pour illustrer l’offre.`,
  `3:05–4:00 · Le socle relie les six métiers. Le périmètre prévoit deux serveurs et un site. Les briques Oracle, UNIX, décisionnel et ordonnancement complètent l’offre. Qualbut pilote l’intégration et organise avec vos équipes les tests de bout en bout.`,
  `4:00–5:00 · Trois appuis sur →. Partir d’un besoin de matière en atelier. Révéler le contrôle budgétaire selon les règles de Techniplasti, puis la commande, puis le stock mis à jour à réception. « Quel seuil ou cas de dépassement voulez-vous tester ? »`,
  `5:00–5:50 · Demander à la DSI de choisir les données critiques et les seuils d’écart. Former les référents pendant le paramétrage. Les métiers et la DSI donnent le feu vert après la recette. Qualbut assiste le démarrage et prend en charge les trois premiers mois de maintenance après installation.`,
  `5:50–6:45 · Huit mois est notre cible indicative, à compter de la commande. Le cadrage fixe les critères de recette. Proposer de choisir ensemble la fenêtre de répétition et la fenêtre de bascule. Passer la parole pour présenter l’investissement.`,
  `6:45–7:50 · Présenter l’estimation HT à périmètre constant. Première année après l’installation : investissement et neuf mois de maintenance. Puis deux années pleines de maintenance dans l’estimation à 36 mois, à 28 840 € HT par an. Confirmer les coûts internes et les récurrents partenaires avant de comparer le coût complet.`,
  `7:50–8:40 · Demander à Techniplasti de faire jouer le même cas à chaque offre. Qualbut propose de montrer la trace d’une validation achat, de faire vérifier les écarts de migration et de faire reprendre une règle de processus à un référent. L’éditeur pilote l’intégration et le transfert de compétences.`,
  `8:40–9:25 · Qualbut est un éditeur français indépendant avec une présence en France. Proposer un échange avec une référence industrielle comparable, sous réserve de son accord. Pour une extension, définir les moyens par site après validation d’Oyonnax.`,
  `9:25–10:00 · Proposer que l’équipe projet choisisse le cas, que la DSI propose le jeu d’essai et que les achats précisent les postes de coût attendus. « Nous vous laisserons un récapitulatif de l’offre et l’ordre du jour proposé pour l’atelier. Sur quelle date pouvons-nous nous engager, et avec quels référents ? » Laisser le comité répondre. Consigner ce qui a été convenu.`,
];

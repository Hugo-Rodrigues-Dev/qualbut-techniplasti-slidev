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
  'Vos attentes et objectifs',
  'Notre analyse',
  'Notre solution',
  'Avantages uniques',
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

// ---------------------------------------------------------------------------
// Couverture
// ---------------------------------------------------------------------------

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
        <p className="qb-cover-lead">Produire dès le premier jour, et vous suivre partout en France.</p>
      </div>
    </div>
    <span className="qb-image-caption">Illustration</span>
  </main>
);

// ---------------------------------------------------------------------------
// 1 · Contexte et enjeux : les trois idées clés, puis ce qui est en jeu
// ---------------------------------------------------------------------------

function Pillar({ label, title, detail, accent = false }: { label: string; title: string; detail: string; accent?: boolean }) {
  return (
    <section className={accent ? 'qb-accent-panel' : undefined}>
      <span className="qb-label">{label}</span>
      <strong>{title}</strong>
      <span>{detail}</span>
    </section>
  );
}

const Stakes: Page = () => (
  <Frame chapter={1} opens title="Trois enjeux guident notre proposition">
    <div className="qb-gate">
      <Pillar label="Produire" title="Lancer le nouveau produit" detail="Avec un système qui suit enfin vos contraintes" />
      <Pillar label="Sécuriser" title="Ne jamais arrêter le site" detail="Une bascule sans panne ni perte de données" />
      <Pillar label="Grandir" title="Préparer la croissance" detail="Une solution qui vous suit partout en France" accent />
    </div>
    <p className="qb-caption">Chaque élément de notre offre se rattache à l’un de ces trois enjeux.</p>
  </Frame>
);

const RiskGain: Page = () => (
  <Frame chapter={1} title="Ce que ce choix d’ERP engage">
    <div className="qb-balance">
      <section>
        <span className="qb-label">Ce que vous risquez</span>
        <ul>
          <li>Un site arrêté le jour de la bascule</li>
          <li>Des stocks faux après la reprise</li>
          <li>Un budget qui dérive avec le paramétrage</li>
        </ul>
      </section>
      <section className="qb-accent-panel">
        <span className="qb-label">Ce que vous gagnez</span>
        <ul>
          <li>Des processus qui suivent vos règles</li>
          <li>Des achats cadrés par le budget</li>
          <li>Un pilotage fiable du nouveau produit</li>
        </ul>
      </section>
    </div>
  </Frame>
);

// ---------------------------------------------------------------------------
// 2 · Vos attentes et objectifs : reformulation par interlocuteur
// ---------------------------------------------------------------------------

function Expectation({ role, title, detail }: { role: string; title: string; detail: string }) {
  return (
    <section>
      <span className="qb-label">{role}</span>
      <strong>{title}</strong>
      <span className="qb-detail">{detail}</span>
    </section>
  );
}

const Expectations: Page = () => (
  <Frame chapter={2} opens title="Ce que nous avons compris de vos attentes">
    <div className="qb-quadrants">
      <Expectation role="Direction des opérations" title="De la souplesse, partout" detail="Un partenaire capable de vous accompagner en France" />
      <Expectation role="Pilotage du projet" title="Le cahier des charges couvert" detail="Fonctionnel et technique, avec un coût total maîtrisé" />
      <Expectation role="Systèmes d’information" title="Une reprise sans surprise" detail="Et aucune panne qui stoppe la production" />
      <Expectation role="Achats" title="Un coût complet maîtrisé" detail="Licences, exploitation, et des budgets sécurisés" />
    </div>
    <p className="qb-caption">Avons-nous oublié une attente importante pour vous ?</p>
  </Frame>
);

// ---------------------------------------------------------------------------
// 3 · Notre analyse : les points sensibles du cahier des charges
// ---------------------------------------------------------------------------

// Le point sensible est affiché d'emblée ; chaque appui sur → révèle notre réponse.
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
  <Frame chapter={3} opens title="Quatre points sensibles, quatre réponses">
    <div className="qb-checks">
      <CheckRow risk="Reprise des données" proof="Préparée dès le cadrage" />
      <CheckRow risk="Continuité du site" proof="Bascule répétée à blanc" />
      <CheckRow risk="Coût complet" proof="Paramétrage court, TCO bas" />
      <CheckRow risk="Croissance future" proof="Un socle duplicable" />
    </div>
  </Frame>
);

// ---------------------------------------------------------------------------
// 4 · Notre solution : produit, service, planning et investissement
// ---------------------------------------------------------------------------

const Product: Page = () => (
  <Frame chapter={4} opens label="Notre solution · Produit" title="Un seul ERP pour tous vos métiers">
    <div className="qb-hub">
      <div className="qb-hub-column"><span>Ventes</span><span>Achats</span><span>Finance</span></div>
      <div className="qb-hub-core"><span className="qb-label">Conçu d’un seul tenant</span><strong>ERP Qualbut</strong></div>
      <div className="qb-hub-column"><span>Stocks</span><span>Production</span><span>Décisionnel</span></div>
    </div>
    <p className="qb-caption">150 utilisateurs simultanés · 50 utilisateurs décisionnel · 2 serveurs sur site</p>
  </Frame>
);

const Purchase: Page = () => (
  <Frame chapter={4} label="Notre solution · Produit" title="Un circuit d’achat cadré par votre budget">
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
    <p className="qb-caption">Un circuit que seul Qualbut intègre en standard.</p>
  </Frame>
);

const Service: Page = () => (
  <Frame chapter={4} label="Notre solution · Service" title="Une équipe Qualbut à chaque étape">
    <div className="qb-gate">
      <Pillar label="Pilote" title="Ingénieur d’affaires" detail="Chef de projet, votre interlocuteur unique" />
      <Pillar label="Architecture" title="Ingénieur système" detail="Serveurs, sécurité et reprise des données" />
      <Pillar label="Métiers" title="Chef de projet fonctionnel" detail="Vos processus modélisés dans l’ERP" accent />
    </div>
    <p className="qb-caption">75 jours de transfert de compétences pour rendre vos référents autonomes.</p>
  </Frame>
);

const Cutover: Page = () => (
  <Frame chapter={4} label="Notre solution · Service" title="La recette donne le feu vert">
    <div className="qb-gate">
      <Pillar label="Tester" title="Reprise à blanc" detail="Données rapprochées avec votre DSI" />
      <Pillar label="Répéter" title="Bascule et retour arrière" detail="Hors de vos pics de production" />
      <Pillar label="Décider ensemble" title="Mise en service" detail="Assistance sur site au démarrage" accent />
    </div>
    <p className="qb-caption">Garantie : trois mois de maintenance offerts après l’installation.</p>
  </Frame>
);

const Timeline: Page = () => (
  <Frame chapter={4} label="Notre solution · Planning" title="Démarrage visé en huit mois">
    <div className="qb-timeline">
      <section><strong>Cadrage</strong><i /><span>M1</span></section>
      <section><strong>Paramétrage</strong><i /><span>M2–M5</span></section>
      <section><strong>Recette</strong><i /><span>M6–M7</span></section>
      <section><strong>Démarrage</strong><i /><span>M8</span></section>
    </div>
    <p className="qb-caption">Huit mois : notre délai moyen constaté entre commande et mise en service.</p>
  </Frame>
);

const investment = {
  components: [
    { name: 'Licences Qualbut', amount: 288_400, color: '#00675a' },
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
    <Frame chapter={4} label="Notre solution · Investissement" title="L’investissement pour Oyonnax">
      <div className="qb-price">
        <section><span className="qb-label">Première année</span><strong><Count to={firstYear} format={euros.format} delay={200} /></strong><span>HT, investissement et maintenance inclus</span></section>
        <section style={{ translate: '-265.77px -324.15px' }}><span className="qb-label">Les années suivantes</span><strong><Count to={investment.annualMaintenance} format={euros.format} delay={340} /></strong><span>HT par an de maintenance</span></section>
      </div>
      <figure className="qb-budget">
        <figcaption>Investissement initial · {euros.format(initial)} HT</figcaption>
        <div className="qb-budget-chart" aria-hidden="true">
          {investment.components.map(item => <i key={item.name} style={{ flexGrow: item.amount, background: item.color }} />)}
        </div>
        <ul>{investment.components.map(item => <li key={item.name}><i style={{ background: item.color }} />{item.name}</li>)}</ul>
      </figure>
      <p className="qb-caption">Les trois premiers mois de maintenance sont offerts au titre de la garantie.</p>
    </Frame>
  );
};

// ---------------------------------------------------------------------------
// 5 · Avantages uniques (stratégie de différenciation)
// ---------------------------------------------------------------------------

function Unique({ n, title, detail }: { n: string; title: string; detail: string }) {
  return (
    <div className="qb-unique-row">
      <span className="qb-unique-n">{n}</span>
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

const Advantages: Page = () => (
  <Frame chapter={5} opens title="Ce que seul Qualbut réunit" tone="dark">
    <div className="qb-unique">
      <Unique n="01" title="Un seul interlocuteur" detail="Éditeur et intégrateur, du cadrage au support" />
      <Unique n="02" title="Un ERP d’un seul tenant" detail="Des modules conçus ensemble, sans assemblage" />
      <Unique n="03" title="Une fiabilité éprouvée" detail="Très peu de pannes, montées de version simples" />
      <Unique n="04" title="Un circuit d’achat exclusif" detail="Chaque demande contrôlée par votre budget" />
      <Unique n="05" title="Vos données chez vous" detail="Hébergées sur vos serveurs, à Oyonnax" />
    </div>
  </Frame>
);

// ---------------------------------------------------------------------------
// 6 · Qui sommes-nous ? Éléments de crédibilité, puis engagement
// ---------------------------------------------------------------------------

const Credibility: Page = () => (
  <Frame chapter={6} opens title="Qualbut, éditeur français indépendant">
    <div className="qb-metrics">
      <section><strong><Count to={30} suffix="+" delay={150} /></strong><span>ans d’activité</span></section>
      <section><strong><Count to={500} suffix="+" delay={270} /></strong><span>sites installés</span></section>
      <section><strong><Count to={50_000} delay={390} /></strong><span>utilisateurs</span></section>
    </div>
    <div className="qb-facts">
      <span><b>260</b> collaborateurs</span>
      <span><b>Lyon</b> + 4 agences en France</span>
      <span><b>100 à 200</b> utilisateurs simultanés chez nos clients</span>
    </div>
  </Frame>
);

const Close: Page = () => (
  <Frame chapter={6} label="Prochaine étape" title="Vérifiez-le sur votre site" tone="dark">
    <div className="qb-close">
      <div className="qb-duration"><strong><Count to={90} delay={150} duration={1000} /></strong><span>minutes à Oyonnax</span></div>
      <div className="qb-close-topics"><span>Votre circuit d’achat, en démonstration</span><span>Un test de reprise sur vos données</span><span>L’échange avec un client de référence</span></div>
    </div>
    <p className="qb-caption">Quelle date retenir, et quels référents mobiliser&nbsp;?</p>
  </Frame>
);

Cover.transition = settle;
Advantages.transition = bloom;
Close.transition = bloom;

export default [
  Cover, Stakes, RiskGain, Expectations, Analysis,
  Product, Purchase, Service, Cutover, Timeline, Budget,
  Advantages, Credibility, Close,
] satisfies Page[];

// Notes orales : 10 minutes au total. Chaque note donne le temps cible,
// l'interlocuteur à regarder en priorité et une question à poser.
export const notes = [
  `0:00–0:30 · Accroche : « Le matin de la bascule, vos équipes doivent pouvoir lancer les ordres de fabrication et faire confiance à leurs stocks. C’est ce que nous allons vous montrer. » Présenter en une phrase les personnes qui prennent la parole et Qualbut, éditeur et intégrateur d’ERP.`,
  `0:30–1:15 · Les trois idées clés qui guident toute l’offre. Le nouveau produit impose un système qui suit les contraintes du site. La production ne peut pas s’arrêter. Et la solution doit pouvoir suivre Techniplasti partout en France. Regarder M. Touroule sur le troisième point. Question : « Partagez-vous cette lecture ? »`,
  `1:15–1:50 · Ce que le client risque et ce qu’il gagne. Insister sur le paramétrage qui fait dériver les budgets : c’est la crainte des achats et du projet. Côté gains, citer le circuit d’achat et le pilotage du nouveau produit. Transition : « Voici ce que nous avons retenu de vos attentes. »`,
  `1:50–2:45 · Reformuler les attentes, une par fonction, sans lire la diapositive. Opérations : souplesse et accompagnement partout en France. Projet : couverture du cahier des charges et TCO. DSI : reprise préparée, aucune panne qui stoppe le site. Achats : coût complet et budgets sécurisés. Poser la question à l’écran et laisser répondre : écouter plus que parler.`,
  `2:45–3:40 · Quatre appuis sur → : chaque point sensible, puis notre réponse. Reprise : notre sas d’entrée et de sortie des données facilite les contrôles, la reprise est préparée dès le cadrage. Continuité : l’architecture est stable et la bascule est répétée à blanc. Coût : le paramétrage reste court car le produit modélise vos processus. Croissance : le même socle se déploie sur d’autres sites.`,
  `3:40–4:20 · Produit. Tous les métiers dans un seul ERP conçu par Qualbut, pas un assemblage de modules. Le périmètre : 150 utilisateurs simultanés, 50 utilisateurs décisionnels, deux serveurs données et production. Les briques Oracle, UNIX, décisionnel et ordonnancement complètent l’offre.`,
  `4:20–5:10 · Trois appuis sur → : partir du besoin de matière, puis le contrôle budgétaire, la commande et le stock mis à jour. S’adresser à M. Achette : c’est le circuit qu’il a vu en démonstration, et Qualbut est le seul à le proposer. Question : « Quel seuil de dépassement voulez-vous tester ? »`,
  `5:10–5:50 · Service. Qualbut constitue une équipe projet : un ingénieur d’affaires chef de projet, un ingénieur système pour l’architecture et un chef de projet fonctionnel. Le transfert de compétences rend le groupe projet de Techniplasti autonome sur ses processus. Pilotage : planning, comptes rendus, tableau d’analyse des risques.`,
  `5:50–6:30 · S’adresser à M. Guique. La reprise est testée à blanc et rapprochée avec la DSI, la bascule et le retour arrière sont répétés hors des pics de production. Les métiers et la DSI décident ensemble de la mise en service. Garantie : trois mois de maintenance pris en charge après l’installation.`,
  `6:30–7:05 · Huit mois de la commande au démarrage : c’est notre délai moyen constaté. Le cadrage fixe les critères de recette. Proposer de caler ensemble les fenêtres de répétition et de bascule. Passer la parole pour l’investissement.`,
  `7:05–8:00 · Présenter les montants HT pour le site d’Oyonnax. Première année : 819 900 € d’investissement et neuf mois de maintenance, soit 841 530 €. Ensuite, 28 840 € par an : 10 % des licences Qualbut. Rappeler que le paramétrage court évite la dérive des coûts. Regarder Mme Plan et M. Achette.`,
  `8:00–8:45 · Les avantages que seul Qualbut réunit. Ne pas citer les concurrents : laisser le comité faire la comparaison. Un seul interlocuteur évite les intégrateurs tiers. Un ERP d’un seul tenant évite les fonctions qui communiquent mal. Fiabilité, circuit d’achat exclusif, données hébergées sur site.`,
  `8:45–9:25 · Qualbut existe depuis plus de 30 ans, avec 260 collaborateurs, un siège à Lyon et quatre agences en France. Nos clients font tourner 100 à 200 utilisateurs en simultané : Techniplasti est dans notre cœur de cible. Proposer un échange avec un client industriel de référence, sous réserve de son accord.`,
  `9:25–10:00 · Proposer un atelier de 90 minutes à Oyonnax : démonstration du circuit d’achat, test de reprise sur un jeu d’essai fourni par la DSI, échange avec une référence. Poser la question et se taire : « Quelle date retenir, et quels référents mobiliser ? » Noter ce qui est convenu.`,
];

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiArrowUpRight, FiGithub } from 'react-icons/fi';
import { useDocTitle, useUser } from '../lib/hooks';
import { EASE, Magnetic } from '../components/fx';
import PageHero from '../components/landing/PageHero';
import { Closing } from '../components/landing/sections';
import SEO from '../seo/pages.json';
import GUIDES from '../seo/guides.json';
import './Home.css';
import './Pages.css';

/** Pages people outside the app link to: same order as the footer "Learn" column. */
export const GUIDE_LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/source-code', label: 'Source code' },
  { to: '/use-cases', label: 'Use cases' },
];

const reveal = (i = 0) => ({ initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.7, ease: EASE, delay: Math.min(i, 4) * 0.05 } });

function Section({ s, i }) {
  return (
    <section className={`guide__sec ${i % 2 ? 'is-alt' : ''}`}>
      <div className="container guide__grid">
        <div className="guide__head">
          <p className="label"><span className="num">0{i + 1}</span> {s.label}</p>
          <h2 className="guide__h2">{s.h2}</h2>
        </div>
        <motion.div className="guide__body" {...reveal()}>
          {s.paras?.map((p) => <p key={p}>{p}</p>)}
          {s.code && <pre className="guide__code"><code>{s.code}</code></pre>}
          {s.steps && (
            <ol className="guide__steps">
              {s.steps.map(([t, d], j) => (
                <motion.li key={t} {...reveal(j)}><span className="num">0{j + 1}</span><div><h3>{t}</h3><p>{d}</p></div></motion.li>
              ))}
            </ol>
          )}
          {s.after?.map((p) => <p key={p}>{p}</p>)}
          {s.list && <ul className="guide__list">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
          {s.table && (
            <div className="guide__table-wrap">
              <table className="guide__table">
                <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}</tr>)}</tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default function Guide({ route }) {
  useDocTitle();
  const user = useUser();
  const page = SEO.pages[route];
  const g = GUIDES[route];
  const others = GUIDE_LINKS.filter((l) => l.to !== route);
  return (
    <div className="home page guide">
      <PageHero
        label={g.label}
        title={page.h1}
        lead={page.lead}
        actions={(
          <>
            <Magnetic><Link to="/#demo" className="btn btn-lg hero__cta-main">Try the live demo <FiArrowRight /></Link></Magnetic>
            <a href={SEO.repo} className="btn btn-lg btn-outline-dark" target="_blank" rel="noopener noreferrer"><FiGithub /> GitHub</a>
          </>
        )}
      />
      <section className="guide__answer">
        <div className="container">
          <p>{g.answer}</p>
        </div>
      </section>
      {g.sections.map((s, i) => <Section key={s.h2} s={s} i={i} />)}
      <section className="faqs section-tight" id="faq">
        <div className="container uses__grid">
          <div className="uses__head">
            <p className="label">FAQ</p>
            <h2 className="h-xl">Questions people ask.</h2>
            <p className="faqs__links">
              {others.map((l) => <Link key={l.to} to={l.to}>{l.label} <FiArrowRight /></Link>)}
              <a href={SEO.repo} target="_blank" rel="noopener noreferrer">Source code on GitHub <FiArrowUpRight /></a>
            </p>
          </div>
          <div className="faqs__list">
            {g.faq.map(([q, a], i) => (
              <motion.div key={q} className="faq__item" {...reveal(i)}>
                <h3>{q}</h3>
                <p>{a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section className="guide__credit">
        <div className="container">
          <p>
            FER was designed and built by <a href="https://abdullahmalik.work" target="_blank" rel="noopener noreferrer">Abdullah Malik</a>, founder of{' '}
            <a href="https://www.fluxwright.co" target="_blank" rel="noopener noreferrer">Fluxwright</a>, a studio for AI, web and mobile products.{' '}
            <a href="https://www.fluxwright.co/projects/facial-emotion-recognition" target="_blank" rel="noopener noreferrer">Read the Fluxwright case study <FiArrowUpRight /></a>
          </p>
        </div>
      </section>
      <Closing user={user} />
    </div>
  );
}

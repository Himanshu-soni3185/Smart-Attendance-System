"use client";
import faqs from './faq.json';

export default function App() {
  return <main>
    <section className="faq-section" aria-label="Frequently asked questions">
      <div className="faq-card">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {faqs.map(({q, a}) => <details key={q}>
            <summary>{q}<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg></summary>
            <p>{a}</p>
          </details>)}
        </div>
      </div>
    </section>
    <div className="grain" aria-hidden="true" />
  </main>;
}

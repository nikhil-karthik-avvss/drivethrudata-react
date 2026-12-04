import { useState, useEffect, useRef } from 'react';
import './Insight.css';

const quotes = [
  {
    heading: 'AI Enablement - Training',
    text: 'We deliver industry use case driven technical training that equips beginners and early career aspirants with the practical skills to pursue and succeed in AI based roles.',
    image: '/objectives/training.svg',
    alt: 'Technical AI training',
    badge: 'AI Enablement',
  },
  {
    heading: 'Leadership Coaching on AI',
    text: 'Best in class coaching and orientation programs that strengthen leaders\' foundation in AI and enable them to apply it effectively to their day to day work.',
    image: '/objectives/coaching.svg',
    alt: 'Leadership coaching on AI',
    badge: 'Leadership Coaching',
  },
  {
    heading: 'Consulting / Solution Development',
    text: 'We enable customers to implement AI powered transformation with confidence, guided by our proven consulting framework, process and approach.',
    image: '/objectives/consulting.svg',
    alt: 'Consulting and solution development',
    badge: 'Consulting & Solutions',
  },
];

export default function Insight() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);

  const goTo = (i) => {
    if (animating || i === current) return;
    setAnimating(true);
    setTimeout(() => { setCurrent(i); setAnimating(false); }, 320);
  };

  const next = () => goTo((current + 1) % quotes.length);

  useEffect(() => {
    timerRef.current = setInterval(next, 5000);
    return () => clearInterval(timerRef.current);
  }, [current, animating]);

  const q = quotes[current];

  return (
    <section className="insight">
      <div className="container">
        <header className="insight__header">
          <span className="insight__title-kicker">What Drives Us</span>
          <h2 className="insight__title">Our Business Objective</h2>
          <span className="insight__title-bar" />
        </header>
      </div>
      <div className="container insight__inner">
        {/* Image */}
        <div className="insight__img-wrap">
          <img src={q.image} alt={q.alt} className={`insight__img ${animating ? 'insight__img--out' : 'insight__img--in'}`} />
          <div className="insight__img-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            <span>{q.badge}</span>
          </div>
        </div>

        {/* Quotes */}
        <div className="insight__content">
          <div className={`insight__quote ${animating ? 'insight__quote--out' : 'insight__quote--in'}`}>
            <h2 className="insight__heading">{q.heading}</h2>
            <p className="insight__text">{q.text}</p>
          </div>

          <div className="insight__dots">
            {quotes.map((_, i) => (
              <button
                key={i}
                className={`insight__dot ${i === current ? 'insight__dot--active' : ''}`}
                onClick={() => { clearInterval(timerRef.current); goTo(i); }}
                aria-label={`Quote ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

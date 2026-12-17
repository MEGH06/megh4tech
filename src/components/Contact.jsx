import { useState } from 'react';
import { CONTACT, SERVICES, SOCIALS, RESUME_NOTE } from '../data/contact';
import { DRIVER } from '../data/driver';
import { Section } from './Sections';

/**
 * The enquiry form composes a mail rather than posting anywhere: the site has
 * no backend, and a third-party form endpoint is one more thing that can drop
 * a lead silently. It opens the visitor's own mail client with everything
 * written, and the address sits right beside it for anyone who would rather
 * just write.
 */
function Enquiry() {
  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [need, setNeed] = useState(SERVICES[0] ?? '');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const ready = name.trim() && from.trim();

  const send = (e) => {
    e.preventDefault();
    if (!ready) return;
    const body = [
      `Name: ${name.trim()}`,
      `Reply to: ${from.trim()}`,
      `Looking for: ${need}`,
      '',
      note.trim() || '(no details yet)',
      '',
      'Sent from megh4tech',
    ].join('\n');
    window.location.href = `mailto:${CONTACT.email}`
      + `?subject=${encodeURIComponent(`Enquiry: ${need}`)}`
      + `&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <form className="form" onSubmit={send}>
      <h3>Start a project</h3>
      <div className="form-grid">
        <label className="field">
          <span>Your name</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" value={from} onChange={(e) => setFrom(e.target.value)} autoComplete="email" required />
        </label>
        <label className="field">
          <span>What you need</span>
          <select className="input" value={need} onChange={(e) => setNeed(e.target.value)}>
            {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
            <option value="Something else">Something else</option>
          </select>
        </label>
      </div>
      <label className="field field-wide">
        <span>What are you building?</span>
        <textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="form-foot">
        <button type="submit" className="btn" disabled={!ready}>Send enquiry</button>
        <p>
          {sent
            ? 'Your mail app should be open with it written. Just press send.'
            : 'Opens your mail app, pre-written.'}
        </p>
      </div>
    </form>
  );
}

export default function Contact() {
  const [allServices, setAllServices] = useState(false);
  return (
    <Section id="contact" num="10" title="Contact">
      <p className="contact-lead">Building something with AI? Let’s talk.</p>
      <a className="link contact-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>

      <dl className="contact-grid">
        <div><dt>Phone</dt><dd><a className="link" href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></dd></div>
        <div><dt>Based in</dt><dd>{CONTACT.base}</dd></div>
        <div><dt>Resume</dt><dd>{RESUME_NOTE}</dd></div>
      </dl>

      <ul className="socials">
        {SOCIALS.map((s) => (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noreferrer" aria-label={`${DRIVER.first} on ${s.name}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.path} /></svg>
              {s.name}
              <span className="handle">{s.handle}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="services">
        <span className="meta">What I take on</span>
        <ul>
          {(allServices ? SERVICES : SERVICES.slice(0, 6)).map((s) => <li key={s}>{s}</li>)}
          {SERVICES.length > 6 ? (
            <li style={{ cursor: 'pointer' }}>
              <button type="button" className="toggle" onClick={() => setAllServices((v) => !v)} aria-expanded={allServices}>
                {allServices ? 'Show less' : `+${SERVICES.length - 6} more`}
              </button>
            </li>
          ) : null}
        </ul>
      </div>

      <Enquiry />
    </Section>
  );
}

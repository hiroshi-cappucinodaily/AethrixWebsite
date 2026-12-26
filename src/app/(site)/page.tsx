import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { ProductScene } from "@/components/product-scene";
import { SystemMap } from "@/components/system-map";
import { company, examples, industries, process, services } from "@/data/site";
import { siteUrl } from "@/lib/site-url";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: company.name,
  legalName: company.legalName,
  url: siteUrl,
  email: company.email,
  description: company.description,
  foundingDate: company.founded,
};

export default function Home() {
  return (
    <main id="main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="hero">
        <div className="wrap hero-text">
          <h1>{company.headline}</h1>
          <div>
            <p>{company.intro}</p>
            <p className="actions">
              <Link className="button" href="/signup">
                Start a project
              </Link>
              <a className="text-link" href="#services">
                See our services
              </a>
            </p>
          </div>
        </div>
        <ProductScene />
      </section>

      <section id="services" className="band wrap">
        <h2>What we do</h2>
        <div className="services">
          {services.map((s) => (
            <article key={s.title}>
              <h3>{s.title}</h3>
              <div>
                <p>{s.text}</p>
                <p className="stack">{s.stack}</p>
              </div>
              <ul>
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="system">
        <div className="wrap split">
          <h2>How the parts fit together</h2>
          <p>
            Most of our work connects things: apps, data and an AI step, with a person checking the result before it reaches the
            business.
          </p>
        </div>
        <SystemMap />
      </section>

      <section className="lime-band">
        <div className="band wrap">
          <h2>Problems we like to be handed</h2>
          <dl className="examples">
            {examples.map((e) => (
              <div key={e.ask}>
                <dt>“{e.ask}”</dt>
                <dd>{e.answer}</dd>
              </div>
            ))}
          </dl>
          <p className="note">These are examples of the work we take on, not client case studies.</p>
        </div>
      </section>

      <section id="process" className="clip">
        <div className="band wrap">
          <h2>How we work</h2>
          <ol className="process">
            {process.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <p className="output">{p.output}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="industries" className="band wrap split ruled">
        <h2>Industries we know</h2>
        <dl className="industries">
          {industries.map((i) => (
            <div key={i.name}>
              <dt>{i.name}</dt>
              <dd>{i.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="company" className="band wrap split ruled">
        <h2>A small company, led by engineers</h2>
        <div className="company">
          <p>
            {company.legalName} was founded in {company.founded}. We keep the team small on purpose: the people who plan your
            system are the people who build it.
          </p>
          <p>
            <Link className="text-link dark" href="/signup">
              Create a company account
            </Link>
          </p>
        </div>
      </section>

      <section id="contact" className="contact">
        <div className="band wrap split">
          <div>
            <h2>Tell us what you&apos;re trying to build</h2>
            <p>A few sentences is enough to start. Describe the problem, who has it and what you have tried so far.</p>
            <p>
              Prefer to write directly?
              <br />
              <a className="text-link" href={`mailto:${company.email}`}>
                {company.email}
              </a>
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}

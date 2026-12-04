import {Button} from '@astryxdesign/core/Button';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {PageHead} from '../layout';
import {Link, useL, useLang} from '../router';
import {whatsapp} from '../site';
import {faqGroups} from '../content/faq';
import {guides} from '../content/guides';
import {POSTS} from '../content/posts';
import {LAST_UPDATED, LAST_UPDATED_EN, legalDocs} from '../content/legal';

function AskBand({text}: {text?: string}) {
  const l = useL();
  return (
    <section className="section">
      <div className="container askband card">
        <h2>{text ?? l('Cevabını bulamadığınız bir şey mi var?', 'Can’t find the answer you need?')}</h2>
        <Button
          label={l('WhatsApp’tan sorun', 'Ask us on WhatsApp')}
          variant="primary"
          size="lg"
          href={whatsapp(l('Merhaba, Likya Menü hakkında bir sorum var.', 'Hello, I have a question about Likya Menü.'))}
          target="_blank"
          rel="noopener noreferrer"
        />
      </div>
    </section>
  );
}

export function FaqPage() {
  const l = useL();
  const groups = faqGroups(useLang());
  return (
    <>
      <PageHead
        eyebrow={l('☕ Türk kahvesi · SSS', '☕ Turkish coffee · FAQ')}
        title={l(<>Net cevaplar, <mark>kısa yoldan.</mark></>, <>Straight answers, <mark>the short way.</mark></>)}
        lead={l('Kurulumdan QR baskısına, dillerden hesaba kadar en çok sorulanlar.', 'The most common questions, from setup and QR printing to languages and price.')}
      />
      <section className="section is-tight">
        <div className="container faqpage">
          <nav aria-label={l('Konular', 'Topics')} className="toc card">
            <p className="toc__title">{l('Konular', 'Topics')}</p>
            {groups.map((g) => (
              <a key={g.id} href={'#' + g.id}>{g.title}</a>
            ))}
          </nav>
          <div className="faqpage__groups">
            {groups.map((g) => (
              <div key={g.id} id={g.id} className="faqgroup">
                <h2>{g.title}</h2>
                <CollapsibleGroup type="single" hasDividers density="spacious">
                  {g.items.map((f) => (
                    <Collapsible key={f.q} value={f.q} trigger={<span className="faq__q">{f.q}</span>} defaultIsOpen={false}>
                      <p className="faq__a">{f.a}</p>
                    </Collapsible>
                  ))}
                </CollapsibleGroup>
              </div>
            ))}
          </div>
        </div>
      </section>
      <AskBand />
    </>
  );
}

export function HelpIndex() {
  const l = useL();
  const list = guides(useLang());
  return (
    <>
      <PageHead
        eyebrow={l('🧂 Kararınca · Yardım merkezi', '🧂 To taste · Help centre')}
        title={l(<>Yardıma ihtiyacınız olmasın. <mark>Yine de burada.</mark></>, <>You shouldn’t need help. <mark>It’s here anyway.</mark></>)}
        lead={l('Her işin kısa, yazılı adımları. İstediğiniz kadar alın; tuz gibi, kararınca.', 'Short, written steps for every task. Take as much as you need, like salt: to taste.')}
      />
      <section className="section is-tight">
        <div className="container">
          <p className="wantto">{l('Şunu yapmak istiyorum…', 'I want to…')}</p>
          <ul className="guides">
            {list.map((g) => (
              <li key={g.slug}>
                <Link className="guide card" to={`/yardim/${g.slug}`}>
                  <span className="venue__emoji" aria-hidden="true">{g.emoji}</span>
                  <span className="guide__title">{g.title}</span>
                  <span className="guide__summary">{g.summary}</span>
                  <span className="guide__meta">{l(`${g.steps.length} adım →`, `${g.steps.length} steps →`)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <AskBand text={l('Takıldığınız bir adım mı var?', 'Stuck on a step?')} />
    </>
  );
}

export function HelpGuide({slug}: {slug: string}) {
  const l = useL();
  const list = guides(useLang());
  const g = list.find((x) => x.slug === slug);
  if (!g) return <NotFound />;
  const next = list[list.indexOf(g) + 1];
  return (
    <>
      <PageHead eyebrow={`${g.emoji} ${l('Yardım merkezi', 'Help centre')}`} title={g.title} lead={g.summary} />
      <section className="section is-tight">
        <div className="container article">
          <Link className="textlink" to="/yardim">{l('← Tüm rehberler', '← All guides')}</Link>
          <ol className="guide__steps">
            {g.steps.map((s, n) => (
              <li key={s.title} className="card">
                <span className="step__n num" aria-hidden="true">{n + 1}</span>
                <div>
                  <h2>{s.title}</h2>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          {g.tip && (
            <p className="tip">
              <strong>{l('İpucu:', 'Tip:')}</strong> {g.tip}
            </p>
          )}
          {next && (
            <Link className="nextlink card" to={`/yardim/${next.slug}`}>
              <span className="caption">{l('Sıradaki rehber', 'Next guide')}</span>
              <span className="guide__title">{next.emoji} {next.title} →</span>
            </Link>
          )}
        </div>
      </section>
    </>
  );
}

// Posts are written in Turkish only; the English index lists them with a note and links to the Turkish pages.
export function BlogIndex() {
  const l = useL();
  const lang = useLang();
  return (
    <>
      <PageHead
        eyebrow="📰 Blog"
        title={l(<>Mutfaktan, <mark>salondan notlar.</mark></>, <>Notes from the kitchen <mark>and the dining room.</mark></>)}
        lead={l(
          'Menü, QR kod, diller ve misafir üzerine kısa, işe yarar yazılar.',
          'Short, practical posts on menus, QR codes, languages and guests. Our posts are written in Turkish.',
        )}
      />
      <section className="section is-tight">
        <div className="container">
          <ul className="posts">
            {POSTS.map((p) => (
              <li key={p.slug}>
                <Link className="post card" to={`/blog/${p.slug}`} keepLang={false} hrefLang="tr" lang={lang === 'en' ? 'tr' : undefined}>
                  <span className="post__emoji" aria-hidden="true">{p.emoji}</span>
                  <span className="guide__title">{p.title}</span>
                  <span className="guide__summary">{p.summary}</span>
                  <span className="guide__meta">{p.date} · {p.readMinutes} dk okuma</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export function BlogPost({slug}: {slug: string}) {
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  return (
    <>
      <PageHead eyebrow={`${p.emoji} Blog · ${p.date} · ${p.readMinutes} dk`} title={p.title} lead={p.summary} />
      <section className="section is-tight">
        <article className="container article prose">
          <Link className="textlink" to="/blog">← Tüm yazılar</Link>
          {p.body.map((b, i) =>
            'h' in b ? <h2 key={i}>{b.h}</h2> : 'p' in b ? <p key={i}>{b.p}</p> : (
              <ul key={i}>
                {b.list.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            ),
          )}
        </article>
      </section>
      <AskBand text="Menünüzü birlikte kuralım mı?" />
    </>
  );
}

export function LegalPage({slug}: {slug: string}) {
  const l = useL();
  const lang = useLang();
  const docs = legalDocs(lang);
  const d = docs.find((x) => x.slug === slug);
  if (!d) return <NotFound />;
  return (
    <>
      <PageHead eyebrow={l('⚖️ Yasal', '⚖️ Legal')} title={d.title} lead={d.description} />
      <section className="section is-tight">
        <div className="container article prose">
          <p className="caption">{l(`Son güncelleme: ${LAST_UPDATED}`, `Last updated: ${LAST_UPDATED_EN}`)}</p>
          {lang === 'en' && (
            <p className="tip">
              This is a translation for convenience. The <Link to={`/${slug}`} keepLang={false} hrefLang="tr">Turkish version</Link> is the binding text.
            </p>
          )}
          {d.sections.map((s) => (
            <div key={s.title}>
              <h2>{s.title}</h2>
              {s.paragraphs.map((t) => (
                <p key={t}>{t}</p>
              ))}
              {s.items && (
                <ul>
                  {s.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <nav aria-label={l('Diğer yasal sayfalar', 'Other legal pages')} className="legalnav">
            {docs.filter((x) => x.slug !== slug).map((x) => (
              <Link key={x.slug} to={`/${x.slug}`}>{x.title}</Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}

export function NotFound() {
  const l = useL();
  return (
    <>
      <PageHead
        eyebrow="🍽️ 404"
        title={l(<>Bu tabak <mark>menüde yok.</mark></>, <>That dish <mark>isn’t on the menu.</mark></>)}
        lead={l('Aradığınız sayfa kaldırılmış ya da adresi değişmiş olabilir.', 'The page you are looking for may have been removed or moved.')}
      />
      <section className="section is-tight">
        <div className="container">
          <Link className="textlink" to="/">{l('← Ana sayfaya dön', '← Back to the home page')}</Link>
        </div>
      </section>
    </>
  );
}

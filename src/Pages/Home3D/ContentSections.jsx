import React from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import 'swiper/css'
import WriteToUs from '../../Components/WriteToUs'
import { clients, sectors, model, team, insights } from './data'

const Head = ({ eyebrow, title, copy }) => (
  <div className="h3d-head">
    <p className="h3d-eyebrow">{eyebrow}</p>
    <h2>{title}</h2>
    {copy && <p className="h3d-head__copy">{copy}</p>}
  </div>
)

/** Existing homepage content that must be kept: clients, sectors, model, team, insights, contact. */
export default function ContentSections({ reduced }) {
  return (
    <div className="h3d-content">
      <section className="h3d-block" id="clients" aria-labelledby="h3d-clients-h">
        <div className="h3d-wrap">
          <Head eyebrow="Client experience" title="Trusted thinking for complex organizations." />
          <h2 id="h3d-clients-h" className="h3d-vh">Our clients</h2>
          <Swiper
            modules={reduced ? [] : [Autoplay]}
            slidesPerView={2}
            loop={!reduced}
            speed={2500}
            autoplay={reduced ? false : { delay: 0, disableOnInteraction: false }}
            breakpoints={{ 576: { slidesPerView: 3 }, 768: { slidesPerView: 4 }, 1024: { slidesPerView: 6 } }}
            className="h3d-clients"
          >
            {clients.map((c) => (
              <SwiperSlide key={c.name}>
                <figure className="h3d-client">
                  <span className="h3d-client__logo"><img src={c.logo} alt={c.name} loading="lazy" /></span>
                  <figcaption>{c.name}</figcaption>
                </figure>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>

      <section className="h3d-block" id="sectors">
        <div className="h3d-wrap">
          <Head eyebrow="Sector experience" title="Industry context changes the answer." copy="Sector pathways help buyers find relevant experience, rather than navigate a generic list of technologies." />
          <ul className="h3d-sectors">
            {sectors.map((s, i) => (
              <li key={s.name}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {s.href ? <Link to={s.href}>{s.name} <i aria-hidden="true">→</i></Link> : <h3>{s.name}</h3>}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h3d-block h3d-model" id="company">
        <div className="h3d-wrap h3d-model__grid">
          <div><p className="h3d-eyebrow">The Alphai model</p><h2>Think like an advisor.<br />Build like a product company.</h2></div>
          <ol>{model.map(([n, x]) => (
            <li key={x}><span>{n}</span><h3>{x}</h3><p>Connect business decisions, user needs, technology and measurable delivery.</p></li>
          ))}</ol>
        </div>
      </section>

      <section className="h3d-block" id="team">
        <div className="h3d-wrap">
          <Head eyebrow="Our team" title="Senior attention. Multidisciplinary delivery." />
          <ul className="h3d-team">
            {team.map((m) => (
              <li key={m.name}>
                <img src={m.image} alt={m.name} width="320" height="472" loading="lazy" />
                <h3>{m.name}</h3><p>{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h3d-block" id="insights">
        <div className="h3d-wrap">
          <Head eyebrow="Perspectives" title="Ideas for leaders building what comes next." copy="A focused editorial program should demonstrate Alphai’s judgment—not repeat technology news." />
          <div className="h3d-insights">
            {insights.map(([tag, title]) => (
              <article key={title}><small>{tag}</small><h3>{title}</h3><p>A practical perspective for leadership teams making complex technology and investment decisions.</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="h3d-block h3d-contact" id="contact">
        <div className="h3d-wrap">
          <Head eyebrow="Start a conversation" title="Have a complex idea? Let’s make it real." copy="Tell us what you are trying to change. We will help identify the most practical first move." />
        </div>
        {/* existing contact form → posts to the existing /Email/SendEmail API, unchanged */}
        <div className="h3d-contact__form"><WriteToUs /></div>
      </section>
    </div>
  )
}

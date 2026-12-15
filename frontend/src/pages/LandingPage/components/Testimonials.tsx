import quoteIc from '../../../assets/landing/quote.svg'

const items = [
  'Lorem ipsum dolor sit amet consectetur. Sit in eget posuere facilisis elementum. Est semper aenean erat est etiam sit. Auctor risus semper ultrices eleifend vel at. Pharetra turpis fames cursus sit in faucibus.',
  'Lorem ipsum dolor sit amet consectetur. In mattis ullamcorper faucibus amet libero. Et varius lorem magna non ultricies dictum duis. Quis imperdiet parturient leo orci libero gravida. Tortor malesuada quam.',
  'Lorem ipsum dolor sit amet consectetur. Lectus placerat convallis vel mauris. Donec nunc tincidunt mattis enim rhoncus viverra libero enim nulla. Faucibus eleifend commodo sollicitudin eu turpis risus vitae.',
]

export default function Testimonials() {
  return (
    <section className="lp-testimonials">
      <div className="lp-container">
        <div className="lp-section-title">
          <h2>Izohlar</h2>
          <p>O’quvchilarimiz tomonidan qoldirilgan izohlar</p>
        </div>
        <div className="lp-testimonials__grid">
          {items.map((text, i) => (
            <article key={i} className="lp-testimonial">
              <img className="lp-testimonial__quote" src={quoteIc} alt="" />
              <p className="lp-testimonial__text">{text}</p>
              <div className="lp-testimonial__author">
                <strong>Xurshid Istamov</strong>
                <span>Frontend kursi o’quvchisi</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

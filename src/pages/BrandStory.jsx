import { Link } from "react-router-dom";
import styles from "./BrandStory.module.css";

const BELIEFS = [
  { icon: "🌸", title: "Comfort comes first", text: "If it is not comfortable, it does not belong in your little one's wardrobe." },
  { icon: "🎀", title: "Style is for everyone", text: "Unique designs let every child, and every family, show their own personality." },
  { icon: "🧸", title: "Quality you can trust", text: "Well-made clothing that is a pleasure to wear and easy to love." },
  { icon: "💛", title: "Everyday happiness", text: "Fashion should be fun, affordable and accessible." },
];

export default function BrandStory() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>BIG HEARTS · CALM DAYS · HAPPIER WORLD</span>
        <h1>Our Brand Story</h1>
        <p className={styles.heroText}>
          Where comfort meets style, and every outfit brings a little happiness.
        </p>
        <span className={styles.heroDecoration} aria-hidden="true">♡</span>
      </section>

      <div className={styles.content}>
        <section className={styles.intro}>
          <div className={styles.introMark} aria-hidden="true">C</div>
          <div>
            <span className={styles.sectionLabel}>OUR STORY</span>
            <h2>Soft, calm and made with love.</h2>
            <p>Welcome to Capybara Baby Care, where comfort meets style!</p>
            <p>
              Capybaras are known for being calm, friendly and happy to share their
              space with everyone. That gentle spirit is what we wanted to bring to
              baby clothing: pieces that feel soft, look lovely and let little ones
              and their parents simply relax.
            </p>
            <p>
              We believe clothing should make you feel comfortable, confident and
              special. It is also a way to express personality, creativity and
              individuality, from the very first outfit. Every design we make is
              meant to add a little happiness to your everyday wardrobe.
            </p>
            <p className={styles.thankYou}>
              Thank you for being part of our journey! <span>♡</span>
            </p>
          </div>
        </section>

        <section className={styles.beliefs}>
          {BELIEFS.map((b) => (
            <article key={b.title} className={styles.beliefCard}>
              <div className={styles.beliefIcon} aria-hidden="true">{b.icon}</div>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </section>

        <section className={styles.values}>
          <article className={styles.valueCard}>
            <div className={styles.valueIcon} aria-hidden="true">✨</div>
            <span className={styles.sectionLabel}>WHERE WE'RE GOING</span>
            <h2>Our Vision</h2>
            <p>
              To build a loved and trusted clothing brand that brings comfort,
              creativity and happiness to families through fashion.
            </p>
            <p>
              We want to be known for unique designs, quality clothing, affordable
              style and a positive shopping experience.
            </p>
          </article>

          <article className={`${styles.valueCard} ${styles.missionCard}`}>
            <div className={styles.valueIcon} aria-hidden="true">❤️</div>
            <span className={styles.sectionLabel}>WHAT WE BELIEVE IN</span>
            <h2>Our Mission</h2>
            <ul className={styles.missionList}>
              <li>Provide stylish and comfortable clothing.</li>
              <li>Celebrate individuality through unique designs.</li>
              <li>Focus on quality, comfort and customer satisfaction.</li>
              <li>Make everyday fashion fun, accessible and enjoyable.</li>
              <li>Build a community of happy and confident customers.</li>
            </ul>
          </article>
        </section>

        <section className={styles.closing}>
          <span aria-hidden="true">♡</span>
          <h2>Thank you for being part of our story.</h2>
          <p>Here's to feeling comfortable, confident and special every day.</p>
          <Link to="/shop" className={styles.cta}>Explore the collection</Link>
        </section>
      </div>
    </main>
  );
}

import styles from './Spinner.module.css';

export default function Spinner({ size = 'default', text = '' }) {
  return (
    <div className={styles.spinnerWrap} role="status" aria-live="polite">
      <div className={`${styles.spinner} ${size === 'lg' ? styles.spinnerLg : ''}`} aria-hidden="true">
        <span className={styles.glow} />
        <span className={styles.ring} />
        <span className={styles.orbit}><i /></span>
        <svg className={styles.heart} viewBox="0 0 24 24">
          <defs>
            <linearGradient id="spinnerHeart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4a6b3" />
              <stop offset="1" stopColor="#e37f8d" />
            </linearGradient>
          </defs>
          <path
            fill="url(#spinnerHeart)"
            d="M12 21S3 14.6 3 8.6C3 5.5 5.3 3.5 7.9 3.5c1.7 0 3.3.9 4.1 2.4.8-1.5 2.4-2.4 4.1-2.4C18.7 3.5 21 5.5 21 8.6 21 14.6 12 21 12 21Z"
          />
        </svg>
      </div>
      <p className={styles.text}>{text || <span className={styles.srOnly}>Loading</span>}</p>
    </div>
  );
}

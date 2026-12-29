import styles from './SocialLinks.module.css';

const socialNetworks = [
  {
    name: 'Instagram',
    href:"https://www.instagram.com/capybara_designers?gwpx=MW03b3QxZXkxbGs5dQ==",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle className={styles.dot} cx="17.5" cy="6.8" r="1" />
      </>
    ),
  },
  {
    name: 'Facebook',
    href:"https://www.facebook.com/profile.php?id=61595390525017",
    icon: <path d="M13.4 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.2V13h2.8v8h3.4Z" />,
  },
  {
    name: 'YouTube',
    href:"",
    icon: <><rect x="2.5" y="5" width="19" height="14" rx="4" /><path className={styles.play} d="m10 8.7 5.5 3.3-5.5 3.3V8.7Z" /></>,
  },
  {
    name: 'X',
    href:"",
    icon: <path d="M18.9 3H21l-6.9 7.9L22.2 21h-6.4l-5-6.5L5.1 21H3l7.4-8.5L2.8 3h6.6l4.5 6 5-6Zm-1.1 16h1.2L8.2 4.9H6.9L17.8 19Z" />,
  },
  {
    name: 'Pinterest',
    href:"",
    icon: <path d="M12 2a10 10 0 0 0-3.6 19.3c0-.8 0-1.8.2-2.7l1.3-5.5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.5-.3 1 .5 1.8 1.5 1.8 1.8 0 3.2-1.9 3.2-4.7 0-2.5-1.8-4.2-4.3-4.2-2.9 0-4.6 2.2-4.6 4.5 0 .9.3 1.9.8 2.4.1.2.2.3.1.6l-.3 1.1c0 .2-.2.3-.5.2-1.3-.6-2.1-2.3-2.1-3.7 0-3 2.2-5.8 6.5-5.8 3.4 0 6.1 2.4 6.1 5.7 0 3.4-2.1 6.1-5 6.1-1 0-2-.5-2.4-1.1l-.7 2.6c-.3 1-.9 1.9-1.3 2.6A10 10 0 1 0 12 2Z" />,
  },
];

export default function SocialLinks({ className = '' }) {
  return (
    <div className={`${styles.socialLinks} ${className}`} aria-label="Social media">
      {socialNetworks.map(({ name,href, icon }) => (
        <a
          key={name}
          href={href || undefined}
          aria-label={name}
          title={name}
          target={href ? '_blank' : undefined}
          rel={href ? 'noopener noreferrer' : undefined}
          onClick={href ? undefined : (event) => event.preventDefault()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            {icon}
          </svg>
        </a>
      ))}
    </div>
  );
}

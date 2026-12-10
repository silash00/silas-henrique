import Container from '../Container';
import { pitch } from '../../data/pitch';
import { useT } from '../../i18n/useT';

export default function Footer() {
  const t = useT();
  const year = new Date().getFullYear();

  return (
    <footer className="py-8 text-sm text-ink-soft">
      <Container className="flex flex-wrap items-center justify-between gap-4">
        <p>
          © {year} {pitch.name}
        </p>
        <a href="#top" className="transition-colors hover:text-ink">
          {t('footer.top')}
        </a>
      </Container>
    </footer>
  );
}

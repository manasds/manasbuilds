import { Container } from "./container";
import { SocialLinks } from "./social-links";
import { yap, tagline } from "@/lib/text";
import styles from "./hero.module.css";

export const Hero = () => (
  <Container className={styles.hero}>
    <div>
      <h1>{yap}</h1>
      <p className="mt-1 mb-3 max-w-48 font-sans text-sm text-balance sm:max-w-none sm:text-base">
        {tagline}
      </p>
      <SocialLinks className="gap-2.5" />
    </div>
  </Container>
);

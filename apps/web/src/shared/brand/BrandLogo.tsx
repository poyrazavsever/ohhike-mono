import logoWithText from "@brand/logo/logoWtext-web.png";
import logoWithTextWhite from "@brand/logo/logoWtextWhite-web.png";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span aria-hidden="true" className="brand-logo">
      <img
        alt=""
        className={`${className ?? ""} brand-logo__image brand-logo__image--light`}
        src={logoWithText}
      />
      <img
        alt=""
        className={`${className ?? ""} brand-logo__image brand-logo__image--dark`}
        src={logoWithTextWhite}
      />
    </span>
  );
}

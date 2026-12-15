"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

import { useTranslate } from "@/hooks/app/useTranslate";
import { useFooterNavigation } from "@/hooks/layout/useFooterNavigation";

import { LottieIcon } from "@/components/ui/LottieIcon";
import DeliveryLink from "@/components/layout/DeliveryLink/DeliveryLink";

import phoneAnimation from "@/assets/animations/phone_animation.json";
import socialIcon_1 from "@/assets/icons/socialIcon_1.svg?url";
import socialIcon_2 from "@/assets/icons/socialIcon_2.svg?url";
import socialIcon_3 from "@/assets/icons/socialIcon_3.svg?url";
import footerLogo from "@/assets/images/footer-logo.svg";

import "./Footer.scss";

const Footer = () => {
  const pathname = usePathname();
  const { isAuth } = useSelector((state: RootState) => state.user);
  const { t, lang } = useTranslate();

  const {
    hovered,
    setHovered,
    isHidden,
    isProductPage,
    handleLogoClick,
    handlePhoneClick,
  } = useFooterNavigation({ pathname, isAuth });

  const { design, rights, orderNumber, socialNetworks } = t.footer;

  if (isHidden) return null;

  return (
    <footer className={`footer ${isProductPage ? "footer-product" : ""}`}>
      <div className="container footer-container">
        <div className="footer__logo">
          <Link href="/" onClick={handleLogoClick}>
            <img src={footerLogo} alt="footer-logo" width={305} height={68} />
          </Link>
        </div>

        <div className="footer__number">
          <p>{orderNumber}</p>
          <Link
            className="footer__number-link"
            href="tel:+79333333911"
            onClick={handlePhoneClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <LottieIcon
              trigger="hover+load"
              isHovered={hovered}
              animationData={phoneAnimation}
              size={24}
            />
            +7 (933) 333-39-11
          </Link>
        </div>

        <div className="footer__social">
          <p>{socialNetworks}</p>
          <ul className="footer__social-list">
            <li className="footer__social-item">
              <Link
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <img src={socialIcon_1} alt="X" width={24} height={24} />
              </Link>
            </li>
            <li className="footer__social-item">
              <Link
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <img
                  src={socialIcon_2}
                  alt="Instagram"
                  width={24}
                  height={24}
                />
              </Link>
            </li>
            <li className="footer__social-item">
              <Link
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <img src={socialIcon_3} alt="Facebook" width={32} height={32} />
              </Link>
            </li>
          </ul>
        </div>

        <div className="footer__copyright">
          <p>
            © YourMeal {new Date().getFullYear()}. {rights}
          </p>
          <p>{design} Anastasia Ilina</p>
        </div>

        <div
          className={`footer__delivery ${lang === "ru" ? "footer__delivery--ru" : ""}`}
        >
          <DeliveryLink className="footer__delivery-link" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;

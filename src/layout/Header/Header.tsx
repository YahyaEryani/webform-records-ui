import "./Header.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInstagram, faXTwitter } from "@fortawesome/free-brands-svg-icons";

type HeaderProps = {
  /** Arabic username shown in the center of the header (RTL). */
  userNameAr?: string;
};

export default function Header({ userNameAr = "اسم المستخدم" }: HeaderProps) {
  return (
    <header className="msyHeader" role="banner" aria-label="MSY header">
      {/* Background cover image (decorative) */}
      <img
        className="msyHeader__bg"
        src="/assets/header/header.jpg"
        alt=""
        aria-hidden="true"
      />

      {/* Gradient overlay to ensure text readability over the image */}
      <div className="msyHeader__overlay" aria-hidden="true" />

      <div className="msyHeader__inner">
        {/* Left: language button + social icons */}
        <div className="msyHeader__left">
          <button className="msyHeader__lang" type="button">
            English
          </button>

          <nav className="msyHeader__icons" aria-label="Social links">
            <a
              className="msyHeader__icon"
              href="https://www.instagram.com/msyqatar"
              aria-label="Instagram"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faInstagram} />
            </a>

            <a
              className="msyHeader__icon"
              href="https://x.com/msyqatar"
              aria-label="Twitter/X"
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={faXTwitter} />
            </a>
          </nav>
        </div>

        {/* Center: user name (RTL) */}
        <div className="msyHeader__middle" dir="rtl">
          <span className="msyHeader__name">{userNameAr}</span>
        </div>

        {/* Right: ministry logo (image already includes text) */}
        <div className="msyHeader__right">
          <a
            title="وزارة الرياضة والشباب - الرئيسية"
            href="https://www.msy.gov.qa/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              className="msyHeader__logo"
              src="/assets/header/SportAndYouthLogoNew.png"
              alt="Ministry of Sports and Youth"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
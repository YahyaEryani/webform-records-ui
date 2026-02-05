import "./Footer.css";

type FooterProps = {
  textAr?: string;
  year?: number;
};

export default function Footer({
  year = 2024,
  textAr = "جميع الحقوق محفوظة لـ وزارة الرياضة والشباب – دولة قطر",
}: FooterProps) {
  return (
    <footer className="msyFooter" role="contentinfo">
      <div className="msyFooter__inner" dir="rtl">
        <span className="msyFooter__text">
          {year} © {textAr}
        </span>
      </div>
    </footer>
  );
}
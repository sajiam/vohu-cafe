import Image from "next/image";
import BottomNavigation from "./bottom-navigation";

export default function AboutScreen() {
  return (
    <main className="about-screen" aria-label="درباره کافه وُهو">
      <Image src="/figma/about-background.png" alt="" fill priority sizes="(max-width: 480px) 100vw, 480px" className="about-background" />
      <div className="about-shade" aria-hidden="true" />
      <div className="about-content">
        <header className="loading-brand about-brand">
          <h1>کافه وُهو</h1>
          <p>لحظات بهتر، با قهوه خوب</p>
        </header>
        <dl className="about-details">
          <div className="about-hours">
            <dt>ساعت کاری کافه</dt>
            <dd>شنبه تا پنجشنبه  ۹:۰۰ الی ۲۳:۰۰<br />جمعه ساعت ۱۱:۰۰ الی ۲۳:۰۰</dd>
          </div>
          <div>
            <dt>شماره تماس</dt>
            <dd><a href="tel:09111311122" dir="ltr">0911 131 1122</a></dd>
          </div>
          <div>
            <dt>اینستاگرام</dt>
            <dd><a href="https://www.instagram.com/vohu.cafe/" target="_blank" rel="noreferrer" dir="ltr">vohu.cafe</a></dd>
          </div>
          <div>
            <dt>آدرس</dt>
            <dd>رشت، گلسار، خیابان ۱۷۶</dd>
          </div>
        </dl>
      </div>
      <BottomNavigation active="about" className="about-navigation" />
    </main>
  );
}

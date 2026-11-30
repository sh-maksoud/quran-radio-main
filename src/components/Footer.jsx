const Footer = () => (
  <footer className="site-footer">
    <div className="container">
      <p className="ayah">﴿ وَإِذَا قُرِئَ الْقُرْآنُ فَاسْتَمِعُوا لَهُ وَأَنصِتُوا لَعَلَّكُمْ تُرْحَمُونَ ﴾</p>
      <p className="muted">
        © {new Date().getFullYear()} إذاعة القرآن الكريم — إذاعات القراء من{' '}
        <a href="https://mp3quran.net" target="_blank" rel="noreferrer">MP3Quran</a>
      </p>
    </div>
  </footer>
);

export default Footer;

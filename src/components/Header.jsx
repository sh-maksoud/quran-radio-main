import { SunIcon, MoonIcon } from './Icons';

const Header = ({ theme, onToggleTheme }) => (
  <header className="site-header">
    <div className="container header-inner">
      <a href="#top" className="brand" aria-label="الصفحة الرئيسية">
        <span className="brand-icon" aria-hidden="true">۞</span>
        <span>
          <strong>إذاعة القرآن الكريم</strong>
          <small>بث مباشر على مدار الساعة</small>
        </span>
      </a>
      <div className="header-end">
        <nav className="nav">
          <a href="#featured">الإذاعات</a>
          <a href="#reciters">القراء</a>
          <a href="#live"><span className="live-dot" /> الحرمين مباشر</a>
        </nav>
        <button
          type="button"
          className="theme-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
          title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
        >
          <span key={theme} className="theme-icon">{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</span>
        </button>
      </div>
    </div>
  </header>
);

export default Header;

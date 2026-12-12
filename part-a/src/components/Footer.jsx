export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">Daily Brew</p>
          <p className="footer-note">Cold brew, ready to pour.</p>
        </div>
        <nav aria-label="Footer" className="footer-links">
          <a href="#benefits">Benefits</a>
          <a href="#ingredients">Ingredients</a>
          <a href="#reviews">Reviews</a>
          <a href="#faqs">FAQs</a>
        </nav>
        <p className="footer-copy">&copy; 2026 Daily Brew</p>
      </div>
    </footer>
  );
}

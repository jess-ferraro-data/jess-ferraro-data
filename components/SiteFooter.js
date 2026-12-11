export default function SiteFooter() {
  return (
    <footer className="footer">
      <div>
        <div className="big">Got a question for the data?</div>
        <a href="https://linkedin.com/in/jessferraro" style={{ display: 'inline-block', marginTop: 14, fontSize: 17, color: 'var(--accent)' }}>Message me on LinkedIn</a>
      </div>
      <nav aria-label="Elsewhere">
        <a href="https://linkedin.com/in/jessferraro">LinkedIn</a>
        <a href="https://github.com/jess-ferraro-data">GitHub</a>
      </nav>
    </footer>
  );
}

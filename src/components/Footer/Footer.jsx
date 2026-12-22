import "./footer.css";
export default function Footer() {
  return <footer className="atlas-footer">
    <div><span className="wordmark"><span className="brand-mark">✦</span><span><em>be</em>Atlas</span></span><p>Discover the world through film.</p></div>
    <div className="footer-info"><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer"><img className="tmdb-logo" src="https://www.themoviedb.org/assets/2/v4/logos/v2/blue_square_2-d537fb228cf3ded904ef09b136fe3fec72548ebc1fea3fbbd1ad9e36364db38b.svg" alt="TMDB" onError={e => {e.currentTarget.style.display="none";}} /></a><p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p><a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">Film data and artwork provided by TMDB ↗</a><p>Independent educational film discovery project by Bereket Abate Gugsa.</p></div>
  </footer>;
}

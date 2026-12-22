import './App.css';

const clubDirectory = 'https://www.icu.ie/clubs/36';
const millenniumEvent = 'https://www.icu.ie/events/2316';
const results = [
  {
    name: 'Senior final standings',
    url: 'https://s2.chess-results.com/tnr1406697.aspx?lan=1&art=1&rd=6&SNode=S0',
  },
  {
    name: 'Junior final standings',
    url: 'https://s1.chess-results.com/tnr1406700.aspx?lan=1&art=1&rd=6&SNode=S0',
  },
];

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <a className="brand" href="#main">
          <span aria-hidden="true">{'\u265E'}</span> Malahide Chess Club
        </a>
        <nav aria-label="Main navigation">
          <a href="#visit">Visit</a>
          <a href="#events">Events</a>
          <a href="#results">Results</a>
          <a href="#puzzle">Puzzle</a>
        </nav>
      </header>
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">MALAHIDE, CO. DUBLIN</p>
            <h1>Malahide <br />Chess Club</h1>
            <p>New to chess or looking for your next competitive game? Come along on a Monday and meet the club.</p>
            <a className="button" href="#visit">Plan your first visit</a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span>{'\u265E'}</span>
          </div>
        </section>

        <div className="information">
          <section className="panel" id="visit">
            <p className="eyebrow">CLUB NIGHT</p>
            <h2>Come play with us</h2>
            <p>Mondays at St. Sylvester&apos;s GAA Club, 2 Church Road, Malahide, K36 EW81.</p>
            <ul>
              <li><strong>Juniors:</strong> 6:30–7:30 pm</li>
              <li><strong>Club night:</strong> from 8:00 pm</li>
            </ul>
            <a href={clubDirectory}>Club contacts and meeting details</a>
          </section>

          <section className="panel" id="events">
            <p className="eyebrow">UPCOMING EVENT</p>
            <h2>Malahide Millennium Tournament</h2>
            <p>1–3 May 2027 at Clayton Hotel Dublin Airport Central. Incorporating the Leinster Championships.</p>
            <p>Check the Irish Chess Union listing for entry updates and organiser contact details.</p>
            <a href={millenniumEvent}>View the official event listing</a>
          </section>

          <section className="panel" id="results">
            <p className="eyebrow">RESULTS</p>
            <h2>2026 Millennium Tournament</h2>
            <ul>
              {results.map(({ name, url }) => (
                <li key={name}><a href={url}>{name}</a></li>
              ))}
            </ul>
          </section>
        </div>

        <section className="puzzle" id="puzzle">
          <div>
            <p className="eyebrow">DAILY TACTICS</p>
            <h2>Find the best move</h2>
            <p>A new chess position every day, courtesy of Lichess.</p>
            <a href="https://lichess.org/training/daily">Solve today&apos;s puzzle on Lichess</a>
          </div>
          <iframe
            title="Lichess daily chess puzzle"
            src="https://lichess.org/training/frame?theme=green&bg=light"
            loading="lazy"
            width="360"
            height="404"
          />
        </section>
      </main>
      <footer className="site-footer">Malahide Chess Club · County Dublin, Ireland</footer>
    </>
  );
}

export default App;

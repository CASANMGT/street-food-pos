import { Link } from 'react-router-dom'
import { CHANGELOG } from '../data/changelogData'

export function ChangelogPage() {
  return (
    <div className="changelog-page">
      <header className="changelog-header">
        <Link to="/" className="changelog-back">← Home</Link>
        <h1>Changelog</h1>
      </header>
      <div className="changelog-list">
        {CHANGELOG.map((release) => (
          <section key={release.version} className="changelog-release">
            <div className="changelog-version">
              <span>v{release.version}</span>
              <span className="changelog-date">{release.date}</span>
            </div>
            {release.added?.length > 0 && (
              <div className="changelog-section">
                <h3>Added</h3>
                <ul>
                  {release.added.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {release.changed?.length > 0 && (
              <div className="changelog-section">
                <h3>Changed</h3>
                <ul>
                  {release.changed.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

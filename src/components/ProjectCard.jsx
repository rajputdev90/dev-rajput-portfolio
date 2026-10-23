import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";

export function FeaturedProject({ project }) {
  return (
    <article className="featured-project">
      <div className="project-copy">
        <div className="project-eyebrow"><span className="signal-dot" />{project.eyebrow}</div>
        <h3>{project.name}<span className="project-period">.</span></h3>
        <p className="project-description">{project.description}</p>
        <div className="project-stack" aria-label="Technologies used">
          {project.stack.map((item) => <span key={item}>{item}</span>)}
        </div>
        <div className="project-links">
          <a className="text-link project-link" href={project.liveSite} target="_blank" rel="noopener noreferrer">
            {project.liveSiteLabel} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a className="text-link project-link" href={project.repository} target="_blank" rel="noopener noreferrer">
            {project.repositoryLabel} <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="project-cover" aria-label="Editorial visual for PocketTrack, not a product screenshot">
        <div className="cover-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="cover-topline"><span>POCKETTRACK</span><span>PERSONAL FINANCE / 001</span></div>
        <div className="cover-wordmark">pocket<span>track</span><sup>↗</sup></div>
        <div className="cover-caption">A STUDENT FINANCE TRACKER</div>
        <div className="cover-bottomline">
          <span><Check size={12} aria-hidden="true" /> LOCAL MODE</span>
          <span><Check size={12} aria-hidden="true" /> OPTIONAL SYNC</span>
          <span>EDITORIAL COVER · NOT A SCREENSHOT</span>
        </div>
        <div className="cover-index" aria-hidden="true">PT</div>
      </div>
    </article>
  );
}

export function ComingSoonCard({ project }) {
  return (
    <article className={`future-card motif-${project.motif}`}>
      <div className="future-topline"><span>{project.id}</span><span className="coming-label">COMING SOON</span></div>
      <div className="future-art" aria-hidden="true">
        <span className="future-shape" />
        <span className="future-glyph">{project.motif === "orbit" ? "◎" : project.motif === "signal" ? "〰" : "▦"}</span>
        <ArrowDownRight className="future-arrow" size={18} />
      </div>
      <div className="future-copy">
        <h3>{project.name}</h3>
        <p>{project.concept}</p>
        <span className="future-status">FUTURE CONCEPT</span>
      </div>
    </article>
  );
}

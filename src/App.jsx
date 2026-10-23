import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Instagram, Linkedin, Mail } from "lucide-react";
import { Navigation } from "./components/Navigation";
import { Reveal } from "./components/Reveal";
import { SectionHeading } from "./components/SectionHeading";
import { ComingSoonCard, FeaturedProject } from "./components/ProjectCard";
import { portfolio } from "./data/portfolio";

function SkillGroup({ label, note, items, kind }) {
  return (
    <div className={`skill-group skill-${kind}`}>
      <div className="skill-group-heading">
        <span className="skill-led" aria-hidden="true" />
        <span>{label}</span>
        <small>{note}</small>
      </div>
      <div className="skill-list">
        {items.map((item, index) => (
          <div className="skill-item" key={item}>
            <span className="skill-number">0{index + 1}</span>
            <span>{item}</span>
            {kind === "learning" && <span className="skill-label">LEARNING</span>}
            {kind === "exploring" && <span className="skill-label">INTEREST</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function GlobeVisual() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    const container = canvas?.parentElement;
    if (!canvas || !context || !container) return undefined;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId;
    let width = 0;
    let height = 0;
    let points = [];
    let lastTime = 0;

    function makePoints(count) {
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      return Array.from({ length: count }, (_, index) => {
        const y = 1 - (index / (count - 1)) * 2;
        const ringRadius = Math.sqrt(1 - y * y);
        const angle = goldenAngle * index;
        const noise = ((index * 9301 + 49297) % 233280) / 233280;
        return {
          x: Math.cos(angle) * ringRadius,
          y,
          z: Math.sin(angle) * ringRadius,
          size: 0.42 + noise * 0.7,
          isAccent: noise > 0.988,
          isSpark: noise > 0.997,
        };
      });
    }

    function draw(time = 0) {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.405;
      const rotation = time * 0.00022;
      const cosRotation = Math.cos(rotation);
      const sinRotation = Math.sin(rotation);
      const tilt = -0.11;
      const cosTilt = Math.cos(tilt);
      const sinTilt = Math.sin(tilt);

      points.forEach((point) => {
        const rotatedX = point.x * cosRotation + point.z * sinRotation;
        const rotatedZ = -point.x * sinRotation + point.z * cosRotation;
        const rotatedY = point.y * cosTilt - rotatedZ * sinTilt;
        const depth = point.y * sinTilt + rotatedZ * cosTilt;
        const light = (depth + 1) / 2;
        const perspective = 1.06 / (1.06 - depth * 0.08);
        const x = centerX + rotatedX * radius * perspective;
        const y = centerY + rotatedY * radius * perspective;
        const dotSize = point.size * (0.55 + light * 0.52);
        const alpha = 0.13 + light * 0.74;

        context.globalAlpha = point.isSpark ? Math.min(1, alpha + 0.18) : alpha;
        context.fillStyle = point.isAccent ? "#d3ff3f" : "#f3f4ed";
        context.beginPath();
        context.arc(x, y, point.isSpark ? dotSize * 1.9 : dotSize, 0, Math.PI * 2);
        context.fill();
      });

      context.globalAlpha = 1;
    }

    function resize() {
      const bounds = container.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const pointCount = width < 360 ? 560 : width < 520 ? 820 : 1200;
      if (points.length !== pointCount) points = makePoints(pointCount);
      draw(motionPreference.matches ? 0 : lastTime);
    }

    function animate(time) {
      lastTime = time;
      draw(time);
      if (!motionPreference.matches) frameId = window.requestAnimationFrame(animate);
    }

    function updateMotion() {
      window.cancelAnimationFrame(frameId);
      if (motionPreference.matches) {
        lastTime = 0;
        draw(0);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    }

    const observer = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(container);
    else window.addEventListener("resize", resize);
    resize();
    if (!motionPreference.matches) frameId = window.requestAnimationFrame(animate);
    if (motionPreference.addEventListener) motionPreference.addEventListener("change", updateMotion);
    else motionPreference.addListener(updateMotion);

    return () => {
      observer?.disconnect();
      if (!observer) window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frameId);
      if (motionPreference.removeEventListener) motionPreference.removeEventListener("change", updateMotion);
      else motionPreference.removeListener(updateMotion);
    };
  }, []);

  return (
    <div className="hero-globe" aria-hidden="true">
      <canvas className="globe-canvas" ref={canvasRef} />
      <svg className="globe-labels" viewBox="0 0 440 440" focusable="false">
        <defs>
          <path id="globe-label-path" d="M 220 20 A 200 200 0 1 1 219.99 20" />
        </defs>
        <g className="globe-label-track">
          <text><textPath href="#globe-label-path" startOffset="1%">LEARNING BY BUILDING ·</textPath></text>
          <text><textPath href="#globe-label-path" startOffset="51%">EXPLORING AI &amp; CODE ·</textPath></text>
        </g>
      </svg>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-field" aria-hidden="true">
        <span className="field-ring ring-a" />
        <span className="field-ring ring-b" />
        <span className="field-cross cross-a" />
        <span className="field-cross cross-b" />
      </div>
      <div className="hero-grid page-width">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="signal-dot" /> DIGITAL IDENTITY <span className="eyebrow-divider">/</span> 001</div>
          <h1 id="hero-title" className="hero-title" aria-label="Dev Rajput">
            <span data-text="DEV">DEV</span><span data-text="RAJPUT.">RAJPUT<span className="title-period">.</span></span>
          </h1>
          <div className="hero-subtitle">
            <span className="subtitle-line" />
            <p>{portfolio.course}<br /><strong>{portfolio.semester}</strong></p>
          </div>
          <p className="hero-intro">Learning the fundamentals. Exploring AI.<br className="desktop-break" /> Building my way forward, one project at a time.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">Explore my work <ArrowDown size={15} aria-hidden="true" /></a>
            <a className="button button-quiet" href="#contact">Get in touch <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <GlobeVisual />
        <a className="scroll-cue" href="#about" aria-label="Scroll to about Dev"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} aria-hidden="true" /></a>
        <div className="hero-index" aria-hidden="true">01 — 05</div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="section about-section" id="about">
      <div className="page-width">
        <SectionHeading index="01" label="A LITTLE ABOUT ME" title={<>Curious by default.<br />Learning by making.</>} note="A student at the very start of the journey." />
        <div className="about-layout">
          <Reveal className="about-lead">
            <span className="about-quote-mark" aria-hidden="true">“</span>
            <p>The best way I know to learn is to make a small thing, then make it better.</p>
          </Reveal>
          <Reveal className="about-copy" delay={100}>
            <p>I’m Dev, a first-semester B.Tech student studying Computer Science and Engineering with a focus on AI. I’m early in the journey: learning web fundamentals, exploring artificial intelligence, and using projects to turn new ideas into something I can use.</p>
            <p>There’s a lot left to learn. That’s the part I’m excited about.</p>
            <div className="about-facts">
              <div><span>STUDYING</span><strong>CSE <i>/</i> AI</strong></div>
              <div><span>RIGHT NOW</span><strong>Semester 01</strong></div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section className="section skills-section" id="skills">
      <div className="page-width">
        <SectionHeading index="02" label="TOOLS & TOPICS" title={<>The toolkit,<br />in progress.</>} note="No scores. Just an honest snapshot of what I know and what I’m learning." />
        <Reveal className="skills-board">
          <SkillGroup label="FOUNDATIONS" note="Fundamentals learned" items={portfolio.skills.foundations} kind="foundation" />
          <SkillGroup label="LEARNING NOW" note="Currently studying" items={portfolio.skills.learning} kind="learning" />
          <SkillGroup label="EXPLORING" note="An area of interest" items={portfolio.skills.exploring} kind="exploring" />
        </Reveal>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="section work-section" id="work">
      <div className="page-width">
        <SectionHeading index="03" label="SELECTED WORK" title={<>Small steps.<br />Real things.</>} note="One current project, plus a few ideas for what could come next." />
        <Reveal><FeaturedProject project={portfolio.featuredProject} /></Reveal>
        <div className="future-heading"><span>FUTURE EXPERIMENTS</span><span>CONCEPTS / NOT BUILT YET</span></div>
        <div className="future-grid">
          {portfolio.futureProjects.map((project, index) => (
            <Reveal key={project.id} delay={index * 90}>
              <ComingSoonCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journey() {
  return (
    <section className="section journey-section" id="journey">
      <div className="page-width journey-layout">
        <div>
          <SectionHeading index="04" label="CURRENTLY IN MOTION" title={<>A beginning,<br />not a finish line.</>} />
          <Reveal className="journey-copy">
            <p>Right now I’m strengthening my web foundations, learning JavaScript and Java, and exploring where AI can be useful. The next step is simple: keep making things, keep asking questions, and get a little better with each build.</p>
          </Reveal>
        </div>
        <Reveal className="journey-card" delay={120}>
          <div className="journey-card-top"><span>NOW / SEMESTER 01</span><span className="signal-dot" /></div>
          <div className="journey-signal" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /></div>
          <div className="journey-card-bottom"><strong>LEARN → BUILD → REPEAT</strong><span>NO SHORTCUTS. JUST CURIOSITY.</span></div>
        </Reveal>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact-section" id="contact">
      <div className="page-width">
        <div className="contact-topline"><span>05 / CONTACT</span><span>OPEN TO A GOOD CONVERSATION</span></div>
        <div className="contact-main">
          <Reveal className="contact-heading">
            <p>Have an idea?</p>
            <h2>Let’s make<br />something <em>matter.</em></h2>
            <a className="contact-email" href={`mailto:${portfolio.email}`}><Mail size={16} aria-hidden="true" /> {portfolio.email} <ArrowUpRight size={16} aria-hidden="true" /></a>
          </Reveal>
          <Reveal className="social-list" delay={120}>
            <a href={portfolio.socialLinks[0].href} target="_blank" rel="noopener noreferrer" aria-label="Connect with Dev on LinkedIn">
              <span className="social-icon"><Linkedin size={17} aria-hidden="true" /></span><span className="social-name">LinkedIn</span><span className="social-handle">{portfolio.socialLinks[0].handle}</span><ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={portfolio.socialLinks[1].href} target="_blank" rel="noopener noreferrer" aria-label="Follow Dev on Instagram">
              <span className="social-icon"><Instagram size={17} aria-hidden="true" /></span><span className="social-name">Instagram</span><span className="social-handle">{portfolio.socialLinks[1].handle}</span><ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={portfolio.socialLinks[2].href} target="_blank" rel="noopener noreferrer" aria-label="View Dev's GitHub profile">
              <span className="social-icon social-github" aria-hidden="true">GH</span><span className="social-name">GitHub</span><span className="social-handle">{portfolio.socialLinks[2].handle}</span><ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
        <footer className="site-footer">
          <a className="footer-brand" href="#top">DR<span>.</span></a>
          <span>© {new Date().getFullYear()} DEV RAJPUT</span>
          <span>MADE WHILE LEARNING <span className="footer-signal">✳</span></span>
          <a className="back-to-top" href="#top">BACK TO TOP ↑</a>
        </footer>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navigation />
      <main id="main-content" className="w-full">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
      </main>
    </>
  );
}

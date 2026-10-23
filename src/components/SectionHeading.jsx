export function SectionHeading({ index, label, title, note }) {
  return (
    <div className="section-heading">
      <div className="section-kicker"><span>{index} /</span> {label}</div>
      <div className="section-title-row">
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </div>
    </div>
  );
}

interface SectionLabelProps {
  numeral?: string;
  kicker?: string;
  title: string;
  align?: 'left' | 'center';
}

export function SectionLabel({ numeral, kicker, title, align = 'left' }: SectionLabelProps) {
  return (
    <header className={`flex flex-col gap-2 ${align === 'center' ? 'items-center text-center' : ''}`}>
      {numeral && (
        <div className="caps flex items-baseline gap-3">
          <span className="roman text-base not-italic" style={{ fontStyle: 'italic' }}>
            {numeral}.
          </span>
          <span>{title}</span>
        </div>
      )}
      {!numeral && <div className="caps">{title}</div>}
      {kicker && <div className="kicker">{kicker}</div>}
    </header>
  );
}

import type { ReactNode } from "react";
import "@/styles/collections.css";

export function CollectionHeader({
  title,
  summary,
  actions,
}: {
  title: string;
  summary: { label: string; value: ReactNode }[];
  actions?: ReactNode;
}) {
  return (
    <header className="collection-header">
      <h1 className="rpg-heading">{title}</h1>
      <div className="collection-header-aside">
        <dl className="collection-totals">
          {summary.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {actions}
      </div>
    </header>
  );
}

export function CollectionEntry({
  title,
  icon,
  badge,
  description,
  facts,
  footer,
}: {
  title: string;
  icon: ReactNode;
  badge?: ReactNode;
  description: string;
  facts?: { label: string; value: ReactNode }[];
  footer?: ReactNode;
}) {
  return (
    <article className="collection-entry">
      <header>
        {icon}
        <h3>{title}</h3>
        {badge}
      </header>
      <p className="collection-description">{description}</p>
      {facts && (
        <dl className="collection-facts">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {footer && <footer>{footer}</footer>}
    </article>
  );
}

export function CollectionLoading() {
  return (
    <p className="collection-loading" role="status">
      Opening your collection…
    </p>
  );
}

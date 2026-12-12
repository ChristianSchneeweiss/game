import { trpc } from "@/utils/trpc";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

export function SharedPreparations() {
  const { data, error } = useQuery(
    trpc.preparation.list.queryOptions(undefined, { refetchInterval: 5000 }),
  );
  if (error)
    return (
      <p className="expedition-error" role="alert">
        {error.message}
      </p>
    );
  const waiting =
    data?.filter(
      (preparation) => !preparation.closedAt && !preparation.dungeonId,
    ) ?? [];
  if (!waiting.length) return null;
  return (
    <section>
      <h3>
        Shared preparations <span>{waiting.length}</span>
      </h3>
      {waiting.map((preparation) => (
        <article className="log-entry" key={preparation.id}>
          <Link to="/dungeons/company/$id" params={{ id: preparation.id }}>
            <span
              className="realm-scene"
              data-realm={preparation.key}
              aria-hidden="true"
            />
            <span>
              <strong>{preparation.name}</strong>
              {preparation.participants
                .map(
                  (participant) =>
                    `${participant.username}${participant.isHost ? " · Host" : ""}`,
                )
                .join(" & ")}
            </span>
            <span>
              <span className="sr-only">Return to preparation</span> →
            </span>
          </Link>
        </article>
      ))}
    </section>
  );
}

/* Squelette pendant le premier chargement : la forme de la page apparaît tout de suite. */
export function Skeleton() {
  return (
    <div className="grid-dash skeleton" role="status" aria-label="Chargement des données météo">
      {[2, 1, 2, 1, 1, 1].map((s, i) => (
        <div key={i} className={'card span-' + s}>
          <i className="sk sk-t" /><i className="sk sk-l" /><i className="sk sk-l short" /><i className="sk sk-b" />
        </div>
      ))}
    </div>
  );
}

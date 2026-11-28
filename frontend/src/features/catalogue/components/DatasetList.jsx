import { useId, useRef, useState } from 'react';
import { useCatalogue } from '../hooks/useCatalogue.js';

function DeleteAction({ id, name, addButton }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const titleId = useId();
  const { removeDataset } = useCatalogue();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    if (pending) return;
    const button = trigger.current;
    dialog.current.close();
    setError('');
    setPending(true);
    try {
      await removeDataset(id);
      if (document.activeElement === button) {
        const actions = [...button.closest('tbody').querySelectorAll('button.delete-action')];
        const index = actions.indexOf(button);
        const available = [...actions.slice(index + 1), ...actions.slice(0, index).reverse()]
          .find(action => action.getAttribute('aria-disabled') !== 'true');
        (available ?? addButton.current)?.focus();
      }
    } catch {
      setError(`Couldn’t delete ${name}. Please try again.`);
      setPending(false);
    }
  }

  return <>
    <button className="delete-action" aria-label={`Delete ${name}`} aria-disabled={pending} ref={trigger}
      aria-haspopup="dialog" onClick={() => { if (!pending) dialog.current.showModal(); }}>
      {pending ? 'Deleting…' : 'Delete'}
    </button>
    <dialog ref={dialog} className="delete-dialog" aria-labelledby={titleId}>
      <h2 id={titleId}>Delete {name}?</h2>
      <div className="dialog-actions">
        <button className="secondary" onClick={() => dialog.current.close()}>Cancel</button>
        <button className="confirm-delete" onClick={remove}>Delete dataset</button>
      </div>
    </dialog>
    {error && <p className="delete-error" role="alert">{error}</p>}
  </>;
}

export function DatasetList({ addButton }) {
  const { datasets } = useCatalogue();
  if (!datasets.length) return <p className="notice" role="status">No datasets yet.</p>;

  return (
    <div className="table-scroll" role="region" aria-label="Dataset list" tabIndex={0}>
      <table aria-label="Datasets">
        <thead><tr>{['Name', 'Owner', 'Tags', 'Summary', 'Delete'].map(label =>
          <th key={label} scope="col">{label}</th>
        )}</tr></thead>
        <tbody>{datasets.map(({ id, name, owner, tags, summary }) => (
          <tr key={id}>
            <th scope="row">{name}</th>
            <td>{owner}</td>
            <td>{tags.length ? <ul className="tags">{tags.map(tag =>
              <li key={tag}>{tag}</li>
            )}</ul> : 'No tags available'}</td>
            <td>{summary || 'Summary unavailable'}</td>
            <td><DeleteAction id={id} name={name} addButton={addButton} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

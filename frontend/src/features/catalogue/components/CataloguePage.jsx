import { useRef } from 'react';
import { useCatalogue } from '../hooks/useCatalogue.js';
import { DatasetForm } from './DatasetForm.jsx';
import { DatasetList } from './DatasetList.jsx';

export function CataloguePage() {
  const addButton = useRef(null);
  const { status, datasets, error, reload } = useCatalogue();
  return (
    <main>
      <header>
        <h1>Data catalogue</h1>
        {status === 'success' && <span>{datasets.length} {datasets.length === 1 ? 'dataset' : 'datasets'}</span>}
      </header>
      {status === 'loading' && <p className="notice" role="status">Loading datasets…</p>}
      {status === 'error' && <div className="notice"><p role="alert">{error}</p><button onClick={reload}>Retry</button></div>}
      {status === 'success' && <><DatasetForm addButton={addButton} /><DatasetList addButton={addButton} /></>}
    </main>
  );
}

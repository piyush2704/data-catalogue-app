import { useRef, useState } from 'react';
import { useCatalogue } from '../hooks/useCatalogue.js';

const emptyDraft = { name: '', owner: '', description: '' };
const labels = { name: 'Name', owner: 'Owner', description: 'Description' };

export function DatasetForm({ addButton }) {
  const dialog = useRef(null);
  const [savedMessage, setSavedMessage] = useState('');
  const { registerDataset } = useCatalogue();
  const [draft, setDraft] = useState(emptyDraft);
  const [errors, setErrors] = useState({});
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const missing = {};
    for (const field of Object.keys(draft)) {
      if (!draft[field].trim()) missing[field] = `Enter a dataset ${field}.`;
    }
    setErrors(missing);
    setFeedback('');
    const firstMissing = Object.keys(missing)[0];
    if (firstMissing) {
      form.elements.namedItem(firstMissing).focus();
      return;
    }

    setPending(true);
    try {
      const { warning } = await registerDataset(draft);
      setDraft(emptyDraft);
      dialog.current.close();
      setSavedMessage(warning?.message || 'Dataset saved.');
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setFeedback(error.fieldErrors ? error.message : 'Couldn’t save the dataset. Please try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className="catalogue-actions">
        <span role="status">{savedMessage}</span>
        <button type="button" ref={addButton} aria-haspopup="dialog" onClick={() => {
          setSavedMessage('');
          setErrors({});
          setFeedback('');
          dialog.current.showModal();
        }}>Add dataset</button>
      </div>
      <dialog ref={dialog} aria-labelledby="register-heading" onCancel={event => {
        if (pending) event.preventDefault();
      }}>
        <form className="dataset-form" onSubmit={submit} noValidate aria-labelledby="register-heading">
          <h2 id="register-heading">Register a dataset</h2>
          <div className="form-fields">
            {Object.entries(labels).map(([name, label]) => {
              const Field = name === 'description' ? 'textarea' : 'input';
              return (
                <div className={name} key={name}>
                  <label htmlFor={name}>{label}</label>
                  <Field id={name} name={name} value={draft[name]} required readOnly={pending}
                    aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? name + '-error' : undefined}
                    onChange={event => {
                      setDraft({ ...draft, [name]: event.target.value });
                      setErrors({ ...errors, [name]: undefined });
                      setFeedback('');
                    }} />
                  {errors[name] && <small id={name + '-error'}>{errors[name]}</small>}
                </div>
              );
            })}
          </div>
          <div className="dialog-actions">
            <button type="button" className="secondary" disabled={pending} onClick={() => dialog.current.close()}>Cancel</button>
            <button disabled={pending}>{pending ? 'Saving…' : 'Save dataset'}</button>
          </div>
          <span className="form-status" role="status">{pending ? 'Saving dataset…' : feedback}</span>
        </form>
      </dialog>
    </>
  );
}

const fields = ['name', 'owner', 'description'];

const labelCharacters = /^[\p{L}\p{M}\p{N} &_.,'’()/-]+$/u;
const letterOrNumber = /[\p{L}\p{N}]/u;
// Allow tabs and line breaks in prose.
const descriptionControls = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/u;

export function validateDataset(body) {
  const code = 'validation_error';
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: { code, message: 'Send a JSON object with name, owner, and description.' } };
  }
  const extra = Object.keys(body).filter(key => !fields.includes(key));
  if (extra.length) {
    return { error: { code, message: `Unexpected dataset fields: ${extra.join(', ')}.` } };
  }

  const metadata = {};
  const errors = {};
  for (const field of fields) {
    const value = body[field];
    if (typeof value !== 'string' || !value.trim()) {
      errors[field] = `Enter a non-blank dataset ${field}.`;
    } else if (field === 'description' && descriptionControls.test(value)) {
      errors[field] = 'Remove unsupported control characters from the description.';
    } else if (field !== 'description' && !labelCharacters.test(value.trim())) {
      errors[field] = `The dataset ${field} accepts letters, numbers, spaces, and these symbols: & - _ . , ' ’ ( ) /`;
    } else if (field !== 'description' && !letterOrNumber.test(value)) {
      errors[field] = `Include at least one letter or number in the dataset ${field}.`;
    } else {
      metadata[field] = value.trim();
    }
  }
  if (Object.keys(errors).length) {
    return { error: { code, message: 'Check the dataset details.', field_errors: errors } };
  }
  return { metadata };
}

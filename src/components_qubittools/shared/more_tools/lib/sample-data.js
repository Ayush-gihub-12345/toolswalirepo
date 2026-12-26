export function getSampleValueForInput(input) {
  if (!input) return '';

  if (input.type === 'select') {
    const options = (input.options || []).filter(Boolean);
    if (!options.length) return '';

    const placeholderMatch = options.find(option => String(option).toLowerCase() === String(input.placeholder || '').toLowerCase());
    return placeholderMatch || options[0];
  }

  if (input.type === 'percent-or-amount') {
    return {
      mode: 'percent',
      value: String(input.placeholder || '10'),
    };
  }

  if (input.type === 'number') {
    return String(input.placeholder ?? '');
  }

  if (input.type === 'textarea') {
    return String(input.placeholder ?? '');
  }

  return String(input.placeholder ?? '');
}

export function getSampleInputs(tool) {
  return (tool?.inputs || []).reduce((acc, input) => {
    acc[input.id] = getSampleValueForInput(input);
    return acc;
  }, {});
}

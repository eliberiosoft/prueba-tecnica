export function fieldErrorId(fieldId: string): string {
  return `${fieldId}-error`;
}

export function FieldError({ fieldId, message }: { fieldId: string; message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p className="text-sm text-red-700" id={fieldErrorId(fieldId)} role="alert">
      {message}
    </p>
  );
}

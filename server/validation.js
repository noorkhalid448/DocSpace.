
export function isValidEmail(email) {
  return (
    typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

export function isValidDocumentInput({ title, owner }) {
  return (
    typeof title === "string" &&
    title.trim().length > 0 &&
    typeof owner === "string" &&
    owner.trim().length > 0
  );
}

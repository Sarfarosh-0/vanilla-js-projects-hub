function validationError(source) {
  if (!source.trim()) return "Paste JSON or load the sample first.";

  try {
    JSON.parse(source);
    return "";
  } catch (error) {
    return "Invalid JSON. " + error.message;
  }
}

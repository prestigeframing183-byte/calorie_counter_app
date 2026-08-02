const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8787";

export async function analyzePhoto(blob) {
  const formData = new FormData();
  formData.append("photo", blob, "photo.jpg");

  const response = await fetch(`${API_BASE_URL}/api/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Analysis failed (${response.status})`);
  }

  return response.json();
}

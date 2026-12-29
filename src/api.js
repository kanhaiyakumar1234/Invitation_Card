const request = async (url, opts = {}) => {
  const res = await fetch(url, { credentials: "same-origin", ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
};

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// Hosting limits request bodies to a few MB, so large photos are scaled down first.
const MAX_BYTES = 1.5 * 1024 * 1024;
const MAX_SIDE = 2000;

const shrink = async (file) => {
  if (!file.type.startsWith("image/") || file.size <= MAX_BYTES) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size < file.size ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
};

export const api = {
  me: () => request("/api/me"),
  login: (username, password) => request("/api/login", json("POST", { username, password })),
  logout: () => request("/api/logout", { method: "POST" }),
  list: () => request("/api/invitations"),
  create: (slug) => request("/api/invitations", json("POST", { slug })),
  remove: (slug) => request(`/api/invitations/${slug}`, { method: "DELETE" }),
  get: (slug) => request(`/api/invitations/${slug}`),
  save: (slug, content) => request(`/api/invitations/${slug}`, json("PUT", { content })),
  upload: async (slug, slot, files) => {
    let photos;
    for (const f of files) {
      const form = new FormData();
      form.append("photo", await shrink(f));
      photos = await request(`/api/invitations/${slug}/photos/${slot}`, { method: "POST", body: form });
    }
    return photos;
  },
  deletePhoto: (slug, slot, id) =>
    request(`/api/invitations/${slug}/photos/${slot}/${id}`, { method: "DELETE" }),
};

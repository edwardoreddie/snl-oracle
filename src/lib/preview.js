// True only for a private preview build (VITE_PREVIEW=1 npm run build). A preview
// page cannot reach other sites or save files, so it says that plainly and does
// not offer buttons that would do nothing. The real site never sets this.
export const PREVIEW = import.meta.env.VITE_PREVIEW === "1";

import STAGE from "./stage.env";
import PROD from "./prod.env";
const env = import.meta.env.DEV ? STAGE : PROD;
export default {
  ...env,
  // Dev-only override from a git-ignored .env.local (e.g. VITE_API_URL=http://localhost:3000)
  ...(import.meta.env.DEV && import.meta.env.VITE_API_URL
    ? { API_URL: import.meta.env.VITE_API_URL }
    : {}),
};

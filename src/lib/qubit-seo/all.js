// The text of every tool at once. For the tests and scripts only: a page loads just its own with loadToolSeo.
import { CALC_TEXT } from "./calc-data/index.js";
import { seoFrom } from "./index.js";
import { TOOL_SEO } from "./own-text.js";

export { TOOL_SEO };
const CALC_DATA = Object.assign({}, ...(await Promise.all(Object.values(CALC_TEXT).map(async (f) => (await f()).default))));
export const toolSeo = (t) => seoFrom(t, TOOL_SEO, CALC_DATA[t.id]);

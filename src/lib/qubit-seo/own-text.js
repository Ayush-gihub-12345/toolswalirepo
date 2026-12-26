// The steps and questions written by hand, for every tool that has its own. Long, so it is loaded only by a page that
// shows one of them (see loadToolSeo in index.js): a Worker has little memory and little time for a request.
import { RADIO_SEO } from "./tools-radio.js";
import { SAMPLE_SEO } from "./tools-samples.js";
import { PDF_MORE_SEO } from "./tools-pdf.js";
import { DOC_SEO } from "./tools-docs";
import { CALC_SEO } from "./tools-calc";
import { WEB_SEO } from "./tools-web";
import { LIFE_SEO } from "./tools-life";
import { DATA_SEO } from "./tools-data";
import { STATS_SEO } from "./tools-stats";
import { PROB_SEO } from "./tools-prob";
import { SIM_SEO } from "./tools-sim";
import { ASTRO_SEO } from "./tools-astro";
import { CHART_SEO } from "./tools-charts";
import { TAROT_SEO } from "./tools-tarot";
import { PALM_SEO } from "./tools-palm";
import { HORO_SEO } from "./tools-horoscope";
import { FAITH_SEO } from "./tools-faith";
import { LAB_SEO } from "./tools-lab";
import { WORLD_SEO } from "./tools-world";
import { DIST_SEO } from "./tools-dist";
import { CSV_SEO } from "./tools-csv";
import { MORE_SEO } from "./tools-more";
import { CREATOR_SEO } from "./tools-creator.js";
import { SEO_TOOLS_TEXT } from "./tools-seo.js";
import { WEB_TOOLS_TEXT } from "./tools-sites.js";

export const TOOL_SEO = { ...RADIO_SEO, ...SAMPLE_SEO, ...PDF_MORE_SEO, ...DOC_SEO, ...CALC_SEO, ...WEB_SEO, ...LIFE_SEO, ...DATA_SEO, ...STATS_SEO, ...PROB_SEO, ...DIST_SEO, ...SIM_SEO, ...ASTRO_SEO, ...CHART_SEO, ...TAROT_SEO, ...PALM_SEO, ...HORO_SEO, ...FAITH_SEO, ...LAB_SEO, ...WORLD_SEO, ...CSV_SEO, ...MORE_SEO, ...CREATOR_SEO, ...SEO_TOOLS_TEXT, ...WEB_TOOLS_TEXT };

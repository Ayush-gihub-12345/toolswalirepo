import { THEMES } from "./theme-list";
import { DEFAULTS } from "./admin/settings";

export { THEMES };
export const START_THEME = DEFAULTS.theme; // what a page is made with

// Runs inline in <head> before first paint, so a saved theme never flashes. Pages are ready-made files, the same for
// everyone, so this is where the visitor's own theme comes in:
//  * the cookie counts first; if it is missing the localStorage copy restores it; then the owner's starting theme;
//  * "Match device" picks light or dark from the device and follows later changes;
//  * a visitor's own colours were saved ready to use (saveCustomVars in theme-client.js).
export const SYSTEM_THEME_SCRIPT = `(function(){try{var d=document.documentElement,g=function(k){try{return localStorage.getItem(k)}catch(e){}},m=document.cookie.match(/(?:^|; )theme=([^;]+)/),c=m&&m[1],s=g("bq:theme");if(!c&&s){var dom=/(^|\\.)bookqubit\\.com$/.test(location.hostname)?";domain=.bookqubit.com":"";document.cookie="theme="+s+";path=/;max-age=31536000;samesite=lax"+dom}var t=c||s||g("qt:start-theme");if(t&&t!=="system"&&/^[a-z]+$/.test(t))d.dataset.theme=t;if(t==="custom"){var v=JSON.parse(g("bq:custom-vars")||"{}");for(var k in v)d.style.setProperty(k,v[k])}if(t!=="system")return;var q=matchMedia("(prefers-color-scheme: dark)");var a=function(){d.dataset.theme=q.matches?"dark":"light"};a();q.addEventListener("change",function(){var x=document.cookie.match(/(?:^|; )theme=([^;]+)/);if(!x||x[1]==="system")a()})}catch(e){}})();`;

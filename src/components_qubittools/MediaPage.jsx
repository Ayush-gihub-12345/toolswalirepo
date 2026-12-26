// The radio and sample file pages. Unlike the other tools their list is part of the page itself, so it is there at once
// and search engines can read it.
import RadioPlayer from "./radio_tools/RadioPlayer";
import SampleFiles, { SizeMaker } from "./sample_tools/SampleFiles";
import { placeOf, stationOf, stationsFor } from "@/lib/qubit-tools-radio";
import { FORMATS, SIZED, formatOf } from "@/lib/qubit-tools-samples";
import { STREAMS } from "@/lib/qubit/radio-streams.js";
import { BASES, samplesOf } from "@/lib/qubit/samples.js";
import { QT_ORIGIN } from "@/lib/qubit-seo/origin";

export const isMediaPage = (t) => t.cat === "online-radio" || t.cat === "sample-files";

export default function MediaPage({ t }) {
  let body;
  if (t.cat === "online-radio") {
    const stations = stationsFor(t.id).map((s) => ({ id: s.id, name: s.name, sub: [s.lang.join(", "), placeOf(s)].filter(Boolean).join(", ") || "Live radio", ...STREAMS[s.id] }));
    body = <RadioPlayer key={t.id} stations={stations} own={Boolean(stationOf(t.id))} />;
  } else if (t.id === "dummy-file-generator") {
    body = <SizeMaker kinds={FORMATS.filter((f) => SIZED.includes(f.ext)).map(({ ext, label }) => ({ ext, label }))} bases={BASES} />;
  } else {
    const { ext, label } = formatOf(t.id);
    body = <SampleFiles key={t.id} format={{ ext, label }} files={samplesOf(ext)} sized={SIZED.includes(ext) ? BASES : null} origin={QT_ORIGIN} />;
  }
  return <div style={{ "--tool": t.tone }}>{body}</div>;
}

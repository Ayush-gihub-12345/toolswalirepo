"use client";
import CreatorTool from "./CreatorTool";
import { WEB_LOOK } from "./web-look-specs.js";
import { WEB_MAKE } from "./web-make-specs.js";
import { WEB_MORE } from "./web-more-specs.js";

export default function WebTool({ tool }) { return <CreatorTool key={tool.id} id={tool.id} spec={WEB_LOOK[tool.id] || WEB_MAKE[tool.id] || WEB_MORE[tool.id]} />; }

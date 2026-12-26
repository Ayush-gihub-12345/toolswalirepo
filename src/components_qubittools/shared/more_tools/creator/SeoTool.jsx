"use client";
import CreatorTool from "./CreatorTool";
import { SEO } from "./seo-specs.js";

export default function SeoTool({ tool }) { return <CreatorTool key={tool.id} id={tool.id} spec={SEO[tool.id]} />; }

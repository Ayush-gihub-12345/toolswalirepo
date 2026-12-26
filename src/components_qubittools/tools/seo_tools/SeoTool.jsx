"use client";
import CreatorTool from "../../shared/more_tools/creator/CreatorTool";
import { SEO } from "./seo-specs.js";

export default function SeoTool({ id }) { return <CreatorTool key={id} id={id} spec={SEO[id]} />; }

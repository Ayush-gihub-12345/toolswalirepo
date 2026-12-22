"use client";
import CreatorTool from "./CreatorTool";
import { YOUTUBE } from "./youtube-specs.js";

export default function YoutubeTool({ tool }) { return <CreatorTool key={tool.id} spec={YOUTUBE[tool.id]} />; }

"use client";
import CreatorTool from "../more_tools/creator/CreatorTool";
import { COUNTRY } from "./country-specs.js";

export default function CountryTool({ id }) { return <CreatorTool key={id} id={id} spec={COUNTRY[id]} />; }

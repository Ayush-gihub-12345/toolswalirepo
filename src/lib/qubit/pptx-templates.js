// The outlines of the PowerPoint templates and of the example, in the light Markdown that textToBlocks reads.
import { textToBlocks } from "./office.js";
import { blocksToSlides, buildPptx } from "./pptx.js";

export const PPT_TEMPLATES = [
  { id: "business-pitch", name: "Business Pitch", theme: "blue", text: "# Your company name\n\nOne line that says what you do\n\n## The problem\n\n- Who has it\n- What it costs them today\n\n## Our answer\n\n- What we make\n- Why it is better\n\n## Market\n\n| Segment | Customers | Value |\n|---|---|---|\n| Shops | 5,000 | 2 crore |\n| Offices | 1,200 | 1 crore |\n\n## Plan\n\n1. Launch in one city\n2. Add delivery partners\n3. Grow to three states\n\n## What we ask\n\n- Funding needed and how it will be used" },
  { id: "project-report", name: "Project Report", theme: "green", text: "# Project report\n\nTeam name, month and year\n\n## Goal\n\n- What the project set out to do\n\n## Progress\n\n| Task | Owner | Status |\n|---|---|---|\n| Design | Asha | Done |\n| Build | Ravi | In progress |\n| Testing | Meera | Not started |\n\n## Risks\n\n- What could delay us\n- What we are doing about it\n\n## Next steps\n\n- Work for the next two weeks" },
  { id: "lesson-plan", name: "Lesson Plan", theme: "warm", text: "# Lesson: the water cycle\n\nClass 6, Science, 40 minutes\n\n## Objectives\n\n- Name the stages of the water cycle\n- Explain why rain falls\n\n## Activity\n\n- Watch water boil and collect the drops\n- Draw the cycle in pairs\n\n## Check understanding\n\n1. What is evaporation?\n2. Where do clouds come from?\n\n## Homework\n\n- List five ways to save water" },
  { id: "portfolio", name: "Portfolio", theme: "dark", text: "# Your name\n\nDesigner and photographer\n\n## About me\n\n- What you do and since when\n\n## Selected work\n\n- Project one: what it was and your part\n- Project two: what it was and your part\n\n## Skills\n\n- Layout, lighting, editing\n\n## Contact\n\n- Email, phone and website" },
  { id: "meeting-agenda", name: "Meeting Agenda", theme: "blue", text: "# Monthly team meeting\n\nDate, time and place\n\n## Agenda\n\n| Time | Topic | Lead |\n|---|---|---|\n| 10:00 | Last month | Asha |\n| 10:20 | New orders | Ravi |\n| 10:40 | Questions | All |\n\n## Decisions\n\n- Write them down here\n\n## Actions\n\n- Task, owner and date" },
];

export const EXAMPLE_DECK = "# Project update\n\nSales team, March\n\n## Work done\n\n- The website is live\n- Forty orders came in\n\n## Orders by week\n\n| Week | Orders |\n|---|---|\n| 1 | 15 |\n| 2 | 25 |\n\n## Next steps\n\n- Add a delivery partner\n- Review prices in April";
export const EXAMPLE_DECK_2 = "# Team plan\n\n## Hiring\n\n- Two packers\n- One accounts executive";

// A small green square, so that the example has a picture to take out.
const PNG = "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGMQL/bEihiGlgQA+SBDgRsqzUsAAAAASUVORK5CYII=";

export const outlineSlides = (text) => blocksToSlides(textToBlocks(text));

export function exampleDeck(text = EXAMPLE_DECK) {
  const picture = { image: { data: Uint8Array.from(atob(PNG), (c) => c.charCodeAt(0)), ext: "png", width: 100, height: 100 } };
  return buildPptx([...outlineSlides(text), picture], { title: "Example" });
}

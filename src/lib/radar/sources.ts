// Add or remove feeds here. Feeds that fail are skipped and shown in the Radar status panel.
// URLs were written from memory: verify each one the first time you run the app.
import type { RadarCategory } from "@/types";
import { SPACE_ONLY } from "./classify";

interface Feed { name: string; url: string; only?: RegExp; fallback?: RadarCategory }
export const FEEDS: Feed[] = [
  { name: "SpaceNews", url: "https://spacenews.com/feed/" },
  { name: "NASA", url: "https://www.nasa.gov/feed/" },
  { name: "Space.com", url: "https://www.space.com/feeds/all" },
  { name: "Universe Today", url: "https://www.universetoday.com/feed" },
  { name: "Ars Technica Space", url: "https://arstechnica.com/space/feed/" },
  { name: "NASASpaceflight", url: "https://www.nasaspaceflight.com/feed/" },
  { name: "Payload", url: "https://payloadspace.com/feed/" },
  { name: "Space in Africa", url: "https://spaceinafrica.com/feed/" },
  { name: "SpaceWatch.Global", url: "https://spacewatch.global/feed/" },
  // General opportunity feeds: only space-related items are kept, untagged ones default to the fallback.
  { name: "Opportunities for Africans", url: "https://www.opportunitiesforafricans.com/feed/", only: SPACE_ONLY, fallback: "Scholarship" },
  { name: "Opportunity Desk", url: "https://opportunitydesk.org/feed/", only: SPACE_ONLY, fallback: "Scholarship" },
  { name: "Scholars4Dev", url: "https://www.scholars4dev.com/feed/", only: SPACE_ONLY, fallback: "Scholarship" },
  { name: "After School Africa", url: "https://www.afterschoolafrica.com/feed/", only: SPACE_ONLY, fallback: "Scholarship" },
  { name: "jobs.ac.uk Aerospace", url: "https://www.jobs.ac.uk/jobs/aerospace-engineering/?format=rss", fallback: "Job" },
];
export const SNAPI_PAGES = 8; // 8 pages x 100 articles from the Spaceflight News API
export const UA = "ASRON-SpaceWatch/1.0 (+https://github.com/Geopossib/asron-spacewatch)";

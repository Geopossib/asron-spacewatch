export type ApiError = null | "rate_limited" | "unavailable";

export interface ApiResult<T> {
  data: T;
  error: ApiError;
  fetchedAt: string;
}

export interface Article {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
}
export type Report = Article;

export interface Launch {
  id: string;
  name: string;
  net: string;
  status: { id: number; name: string; abbrev: "Go" | "TBD" | "Success" | "Failure" | "Hold" | string };
  launch_service_provider: { id: number; name: string; type: string };
  rocket: { configuration: { name: string } };
  pad: { name: string; latitude?: string; longitude?: string; location: { name: string; country_code: string } };
  mission: { name: string; description: string } | null;
  image: string | null;
}

export interface SpaceEvent {
  id: number;
  name: string;
  description: string;
  date: string;
  type: { name: string };
  location: string | null;
  feature_image: string | null;
  news_url: string | null;
}

export interface Organisation {
  id: number;
  name: string;
  abbrev: string;
  type: "Government" | "Commercial" | "Research";
  country_code: string;
  region: "Africa" | "Global";
  logo_url: string | null;
  description: string;
  info_url: string | null;
}

export interface Opportunity {
  id: string;
  title: string;
  category: "Internship" | "Scholarship" | "Fellowship" | "Hackathon" | "Grant" | "Competition";
  organiser: string;
  deadline: string;
  eligibility: string[];
  applyUrl: string;
}

export type RadarCategory = "News" | "Event" | "Scholarship" | "Internship" | "Job" | "Grant";
export interface RadarItem {
  id: string; title: string; url: string; source: string; summary: string;
  publishedAt: string; category: RadarCategory; africa: boolean; image: string | null;
}
export interface RadarResult {
  items: RadarItem[]; sources: { name: string; ok: boolean; count: number; note?: string }[];
  error: ApiError; fetchedAt: string;
}

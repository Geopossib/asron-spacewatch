import type { RadarCategory } from "@/types";

// Order matters: the first match wins. Keyword rules are approximate, not perfect.
const RULES: [RadarCategory, RegExp][] = [
  ["Internship", /\binterns?\b|\binternships?\b|\btraineeship/i],
  ["Scholarship", /scholarship|fellowship|bursar(y|ies)|studentship/i],
  ["Grant", /call for proposals|funding opportunit|request for proposals|\brfp\b|grant (program|opportunit|call)|grants? (available|open)/i],
  ["Job", /we'?re hiring|now hiring|job (opening|posting|opportunit)|vacanc(y|ies)|join our team|recruit(ing|ment)|careers? at\b|apply (now|by|before)/i],
  ["Event", /conference|summit|webinar|symposium|workshop|\bexpo\b|congress|hackathon|call for abstracts|save the date/i],
];
export const classify = (text: string): RadarCategory => RULES.find(([, re]) => re.test(text))?.[0] ?? "News";

const AFRICA = /\b(africa|african|nigeria|nasrda|south africa|sansa|egypt|egsa|kenya|ghana|ethiopia|rwanda|algeria|morocco|angola|senegal|tunisia|uganda|tanzania|mauritius|zambia|zimbabwe)\b/i;
export const isAfrica = (text: string) => AFRICA.test(text);

export const urlKey = (u: string) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").split(/[?#]/)[0].replace(/\/$/, "");
export const SPACE_ONLY = /space|aerospace|satellite|astronom|astrophys|rocket|orbit|nasa|\besa\b|earth observation|remote sensing|geospatial|aviation|avionics|cubesat/i;

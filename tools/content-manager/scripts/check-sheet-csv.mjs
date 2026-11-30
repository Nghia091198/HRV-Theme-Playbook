// Read-only: can the published/shared Google Sheet be read as CSV (the URL the theme builds from the settings link)?
const ID = "11fOZIkZziM1cFORIW0AcfaK7StG5VpHcKRywCmoR0gs";
const GID = "633382566";
const url = `https://docs.google.com/spreadsheets/d/${ID}/export?format=csv&gid=${GID}`;
const response = await fetch(url, { redirect: "follow" });
const text = await response.text();
console.log(JSON.stringify({
  url,
  status: response.status,
  final_url: response.url.slice(0, 120),
  content_type: response.headers.get("content-type"),
  looks_like_login: /accounts\.google\.com|ServiceLogin|<html/i.test(text.slice(0, 500)),
  first_lines: text.split(/\r?\n/).slice(0, 4),
  rows: text.split(/\r?\n/).length,
}, null, 1));

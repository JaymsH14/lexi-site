/**
 * The hero follows the real sky over San Diego. The sunrise and sunset are worked out here from the
 * date (standard sunrise equation, within a minute and a half), so nothing is fetched and nothing goes stale.
 * Loaded in <head> without defer, so the sky is right before the first paint.
 */
const ZONE = "America/Los_Angeles";
const LAT = 32.7157, LNG = -117.1611;
const MINUTE = 60000, DAY = 86400000;

/** Sunrise and sunset, in ms, for the San Diego calendar day that contains `now`. */
function sunTimes(now) {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(now).split("-").map(Number);
  const rad = Math.PI / 180;
  const west = -LNG / 360;
  const cycle = Math.round((Date.UTC(y, m - 1, d, 20) - Date.UTC(2000, 0, 1, 12)) / DAY - west);
  const noon = cycle + west;
  const anomaly = rad * (357.5291 + 0.98560028 * noon);
  const centre = rad * (1.9148 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly) + 0.0003 * Math.sin(3 * anomaly));
  const longitude = anomaly + centre + rad * 102.9372 + Math.PI;
  const tilt = Math.asin(Math.sin(longitude) * Math.sin(rad * 23.4397));
  const transit = noon + 0.0053 * Math.sin(anomaly) - 0.0069 * Math.sin(2 * longitude);
  const half = Math.acos((Math.sin(rad * -0.833) - Math.sin(rad * LAT) * Math.sin(tilt)) / (Math.cos(rad * LAT) * Math.cos(tilt))) / (2 * Math.PI);
  const at = (days) => Date.UTC(2000, 0, 1, 12) + days * DAY;
  return { rise: at(transit - half), set: at(transit + half) };
}

/** "4:47", San Diego time. */
function clock(ms) {
  return new Date(ms).toLocaleTimeString("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/i, "");
}

/** "2 hours and 5 minutes" */
function span(ms) {
  const total = Math.max(1, Math.round(ms / MINUTE));
  const hours = Math.floor(total / 60), minutes = total % 60;
  const part = (n, word) => (n ? `${n} ${word}${n > 1 ? "s" : ""}` : "");
  return [part(hours, "hour"), part(minutes, "minute")].filter(Boolean).join(" and ");
}

/** What the sky is doing now, and what she says about it. Edit her lines here. */
function skyNow(now, hour) {
  const { rise, set } = sunTimes(now);
  if (now < rise - 40 * MINUTE) return ["night", `I should be asleep. The sun's back in ${span(rise - now)}, and so am I.`];
  if (now < rise) return ["golden", `Sun's up in ${span(rise - now)}. I'm already making matcha.`];
  if (now < rise + 45 * MINUTE) return ["golden", `The sun came up at ${clock(rise)}. Look at that light.`];
  if (now < set - 60 * MINUTE) {
    if (hour < 11) return ["day", "Yoga up at Torrey Pines, then an iced matcha on the way down."];
    if (hour < 14) return ["day", "Fish tacos first. Then if somebody has a volleyball, I'm in."];
    return ["day", `There's sand in my bag again. Sunset's in ${span(set - now)}, and I'm saving you a spot.`];
  }
  if (now < set) return ["golden", `It's golden hour. ${span(set - now)} until the sun's down, so I'm at the beach.`];
  if (now < set + 40 * MINUTE) return ["golden", `The sun went down at ${clock(set)}. Stay for the pink part.`];
  return ["night", `Hoodie on, toes still in the sand. The sun's back in ${span(sunTimes(now + DAY).rise - now)}.`];
}

/** Put the sun where it really is between sunrise and sunset, or the moon between sunset and sunrise. */
function drawPath(path, now) {
  const { rise, set } = sunTimes(now);
  const isDay = now >= rise && now < set;
  const from = isDay ? rise : now < rise ? sunTimes(now - DAY).set : set;
  const to = isDay ? set : now < rise ? rise : sunTimes(now + DAY).rise;
  const done = (now - from) / (to - from);
  const angle = Math.PI * (1 - done);
  path.querySelector("g").setAttribute("transform", `translate(${120 + 96 * Math.cos(angle)} ${70 - 54 * Math.sin(angle)})`);
  path.querySelector(".path-done").setAttribute("stroke-dasharray", `${done} 2`);
  const [left, right] = path.querySelectorAll("text");
  left.textContent = `${isDay ? "Sunrise" : "Sunset"} ${clock(from)}`;
  right.textContent = `${isDay ? "Sunset" : "Sunrise"} ${clock(to)}`;
  path.classList.toggle("is-moon", !isDay);
  path.setAttribute("aria-label", isDay ? `Sunrise ${clock(from)} AM, sunset ${clock(to)} PM` : `Sunset ${clock(from)} PM, sunrise ${clock(to)} AM`);
  path.removeAttribute("hidden");
}

/** Color the hero, then fill in the clock, the sun path and her line once they exist. */
function updateSky() {
  const now = Date.now();
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", hourCycle: "h23" }).format(now));
  const [sky, line] = skyNow(now, hour);
  document.documentElement.dataset.sky = sky;
  const time = document.querySelector(".hero-time");
  if (!time) return;
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  time.textContent = `${clock(now)} ${hour < 12 ? "AM" : "PM"}`;
  time.hidden = false;
  document.querySelector(".hero-hello").textContent = hour < 5 ? "Still up? So is San Diego." : `${greeting} from San Diego`;
  drawPath(document.querySelector(".sun-path"), now);
  document.querySelector(".hero-line").textContent = line;
}

updateSky();
document.addEventListener("DOMContentLoaded", updateSky);
setInterval(updateSky, 5000);

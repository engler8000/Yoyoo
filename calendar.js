(() => {
  "use strict";

  const berlin = new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin", year: "numeric", month: "numeric", day: "numeric"
  });
  const seasons = ["winter", "spring", "summer", "autumn"];

  // Gregorianischer Ostersonntag nach Meeus/Jones/Butcher, gezählt ab dem 22. März.
  function easterSunday(year) {
    const floor = Math.floor;
    const a = year % 19;
    const b = floor(year / 100);
    const c = year % 100;
    const g = floor((b - floor((b + 8) / 25) + 1) / 3);
    const h = (19 * a + b - floor(b / 4) - g + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * floor(c / 4) - h - c % 4) % 7;
    const m = floor((a + 11 * h + 22 * l) / 451);
    return Date.UTC(year, 2, 22 + h + l - 7 * m);
  }

  function eventAt(year, month, day) {
    if (month === 2 && day === 14) return "valentine";
    if (month === 6 && day >= 20 && day <= 22) return "midsummer";
    if (month === 10 && day >= 15) return "halloween";
    if (month === 11 && day >= 10 && day <= 12) return "lanterns";
    if (month === 12 && (day === 5 || day === 6)) return "nicholas";
    if (month === 12 && day <= 26) return "christmas";
    if ((month === 12 && day === 31) || (month === 1 && day <= 2)) return "newyear";

    // UTC nur für die Differenz der Kalendertage, unabhängig von der Sommerzeit.
    const days = (Date.UTC(year, month - 1, day) - easterSunday(year)) / 86400000;
    if (days >= -52 && days <= -47) return "carnival";
    if (days >= -7 && days <= 1) return "easter";
    if (days >= 48 && days <= 50) return "pentecost";
    return null;
  }

  function at(date = new Date()) {
    const { year, month, day } = Object.fromEntries(
      berlin.formatToParts(date).map(({ type, value }) => [type, Number(value)])
    );
    const season = seasons[Math.floor((month % 12) / 3)];
    const event = eventAt(year, month, day);
    return { season, event, key: event || season };
  }

  let currentKey;
  let currentSeason;
  let timer;
  function refresh() {
    const now = new Date();
    clearTimeout(timer);
    timer = setTimeout(refresh, 60000 - now.getTime() % 60000);
    const theme = at(now);
    if (currentKey === theme.key && currentSeason === theme.season) return;
    const initial = currentKey === undefined;
    currentKey = theme.key;
    currentSeason = theme.season;
    document.documentElement.dataset.season = theme.season;
    document.documentElement.dataset.theme = theme.key;
    if (!initial) document.dispatchEvent(new CustomEvent("yoyoo:theme", { detail: theme }));
  }

  window.YoyooCalendar = { at };
  refresh();
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  window.addEventListener("focus", refresh);
})();

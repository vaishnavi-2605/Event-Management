export const UPI_ID = "techfestnexus@upi";

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11
};

export function generateRegistrationId(event) {
  const stamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 900 + 100);
  return `TF-${event.eventId.split("-")[0].toUpperCase()}-${stamp}${random}`;
}

export function qrImageUrl(data, size = 220) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}`;
}

export function eventPosterData(event) {
  if (event?.posterUrl) return event.posterUrl;

  const palette = {
    "Computer Science Engineering": ["#48a1ff", "#1d4dbe"],
    "Electronics & Communication": ["#13d8c5", "#009d8d"],
    "Mechanical Engineering": ["#ffb040", "#e06b00"],
    "Civil Engineering": ["#8ad15a", "#3f8f2d"],
    "Electrical Engineering": ["#ff6f91", "#d54167"],
    "AI & Data Science": ["#a07dff", "#5c41db"]
  };
  const [c1, c2] = palette[event.department] || ["#49a3ff", "#13d8c5"];
  const title = event.title.replace(/&/g, "&amp;");
  const dept = event.department.replace(/&/g, "&amp;");
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='1200' height='700'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${c1}'/>
          <stop offset='100%' stop-color='${c2}'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)'/>
      <circle cx='1040' cy='120' r='180' fill='rgba(255,255,255,0.12)'/>
      <circle cx='140' cy='610' r='210' fill='rgba(0,0,0,0.12)'/>
      <text x='70' y='360' font-size='68' fill='white' font-family='Space Grotesk, Arial, sans-serif' font-weight='700'>${title}</text>
      <text x='70' y='430' font-size='34' fill='rgba(255,255,255,0.9)' font-family='Space Grotesk, Arial, sans-serif'>${dept}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function subEventPosterData(parentEvent, subEvent) {
  const palette = {
    "Computer Science Engineering": ["#7e57ff", "#3a2a95"],
    "Electronics & Communication": ["#0ed6c6", "#007f73"],
    "Mechanical Engineering": ["#ffb25f", "#b56a0a"],
    "Civil Engineering": ["#95db62", "#4a9533"],
    "Electrical Engineering": ["#ff7fa4", "#9f2a52"],
    "AI & Data Science": ["#a38eff", "#5a40d9"],
    "Information Technology": ["#5ab8ff", "#1b5ea8"]
  };
  const dept = parentEvent?.department || "TechFest";
  const [c1, c2] = palette[dept] || ["#49a3ff", "#13d8c5"];
  const title = String(subEvent?.title || "Sub Event").replace(/&/g, "&amp;");
  const safeDept = String(dept).replace(/&/g, "&amp;");

  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='1200' height='700'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${c1}'/>
          <stop offset='100%' stop-color='${c2}'/>
        </linearGradient>
      </defs>
      <rect width='100%' height='100%' fill='url(#g)'/>
      <circle cx='1030' cy='100' r='170' fill='rgba(255,255,255,0.12)'/>
      <circle cx='120' cy='620' r='220' fill='rgba(0,0,0,0.12)'/>
      <text x='70' y='330' font-size='62' fill='white' font-family='Space Grotesk, Arial, sans-serif' font-weight='700'>${title}</text>
      <text x='70' y='405' font-size='30' fill='rgba(255,255,255,0.9)' font-family='Space Grotesk, Arial, sans-serif'>${safeDept}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function eventDateFromTime(event) {
  const dateText = String(event?.time || "").split("|")[0].trim();
  const direct = new Date(dateText);
  if (!Number.isNaN(direct.getTime())) return direct;

  const normalized = dateText
    .replace(/(\d+)(st|nd|rd|th)/gi, "$1")
    .replace(/[,./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  let match = normalized.match(/^(\d{1,2})\s+([a-z]+)(?:\s+(\d{4}))?/);
  if (match) {
    const day = Number(match[1]);
    const month = MONTH_MAP[match[2]];
    const year = Number(match[3] || new Date().getFullYear());
    if (Number.isInteger(month) && day >= 1 && day <= 31) return new Date(year, month, day);
  }

  match = normalized.match(/^([a-z]+)\s+(\d{1,2})(?:\s+(\d{4}))?/);
  if (match) {
    const month = MONTH_MAP[match[1]];
    const day = Number(match[2]);
    const year = Number(match[3] || new Date().getFullYear());
    if (Number.isInteger(month) && day >= 1 && day <= 31) return new Date(year, month, day);
  }

  return new Date("");
}

export function eventDateLabel(event) {
  const rawDate = String(event?.time || "").split("|")[0].trim();
  const parsed = eventDateFromTime(event);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }
  return rawDate || "To be announced";
}

export function eventTimeLabel(event) {
  const raw = String(event?.time || "");
  const parts = raw.split("|").map((x) => x.trim()).filter(Boolean);
  if (parts.length > 1) return parts[1];
  return parts[0] || "To be announced";
}

export function isEventHappened(event) {
  const eventDate = eventDateFromTime(event);
  if (Number.isNaN(eventDate.getTime())) return false;
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return eventDate < todayStart;
}

export function registrationCloseDate(event) {
  const eventDate = eventDateFromTime(event);
  if (Number.isNaN(eventDate.getTime())) return null;
  return new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate() - 1);
}

export function isRegistrationClosed(event, now = new Date()) {
  const closeDate = registrationCloseDate(event);
  if (!closeDate) return false;
  return now >= closeDate;
}

export function openPrintPassWindow(passData) {
  const printWin = window.open("", "_blank", "width=700,height=900");
  if (!printWin) return;
  printWin.document.write(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Event Pass - ${passData.registrationId}</title>
      <style>
        body { font-family: Arial, sans-serif; background: #f5f8ff; margin: 0; padding: 24px; color: #10243a; }
        .pass { max-width: 620px; margin: 0 auto; background: #fff; border: 1px solid #d7e3f2; border-radius: 14px; padding: 20px; }
        h1 { margin: 0 0 14px; font-size: 22px; }
        p { margin: 8px 0; font-size: 15px; line-height: 1.45; }
        .id { font-size: 17px; font-weight: 700; color: #0b5d8d; }
      </style>
    </head>
    <body>
      <div class="pass">
        <h1>TechFest Nexus - Event Pass</h1>
        <p class="id"><strong>Registration ID:</strong> ${passData.registrationId}</p>
        <p><strong>Name:</strong> ${passData.fullName}</p>
        <p><strong>Team Members:</strong> ${passData.teamMembers}</p>
        <p><strong>Event:</strong> ${passData.eventName}</p>
        <p><strong>Department:</strong> ${passData.department}</p>
        <p><strong>Event Time:</strong> ${passData.time}</p>
        <p><strong>Event Address:</strong> ${passData.address}</p>
        <p><strong>Guide Name:</strong> ${passData.guide}</p>
        <p><strong>Guide Phone:</strong> ${passData.guidePhone || "N/A"}</p>
      </div>
      <script>
        window.onload = function () { window.print(); };
        window.onafterprint = function () {
          try {
            if (window.opener && !window.opener.closed) {
              window.opener.location.href = "/";
            }
          } catch (e) {}
          window.close();
        };
      <\/script>
    </body>
    </html>
  `);
  printWin.document.close();
}

import { CONTACT } from "../content";

// Colours are the tokens in app/globals.css. Dark values are derived from the same palette.
export const ORGANIZATION = "Sharing & Circular Innovations Society";

const COLOR = {
  paper: "#f4f0e5",
  card: "#ffffff",
  ink: "#14261d",
  inkSoft: "#45564b",
  pine: "#497e64",
  pineDeep: "#1b3428",
  leaf: "#d6e59a",
  clay: "#e8722c",
  clayShadow: "#b26e45",
  violetSoft: "#f6d7e8",
  line: "#d9d6c8",
  footerText: "#c9d3c6",
  footerFaint: "#b4c2b7",
};

const DARK = {
  page: "#0e1812",
  card: "#1b3428",
  box: "#14261d",
  text: "#f4f0e5",
  soft: "#c9d3c6",
  line: "#35503f",
  footer: "#0a120d",
};

const LOCATION = `${CONTACT.postalAddress.city}, ${CONTACT.postalAddress.region}`;

const BODY_FONT = `'Instrument Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif`;
const DISPLAY_FONT = `'Bricolage Grotesque', 'Avenir Next', 'Trebuchet MS', 'Helvetica Neue', Helvetica, Arial, sans-serif`;

const FOOTER_LINKS = [
  { label: "Initiatives", path: "/initiatives" },
  { label: "Start one", path: "/start" },
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
];

const HERO = {
  warm: {
    file: "hero-warm@2x.jpg",
    height: 220,
    alt: "Neighbours sharing tools, skills and time together",
  },
  calm: {
    file: "hero-calm@2x.jpg",
    height: 120,
    alt: "Sharing and Circular Innovations Society seal",
  },
};

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const linkUrls = (escaped: string) =>
  escaped.replace(
    /https?:\/\/[^\s<]+/g,
    (href) =>
      `<a href="${href}" style="color:${COLOR.leaf};text-decoration:underline;">${href}</a>`,
  );

const multiline = (text: string) => escapeHtml(text).replace(/\n/g, "<br>");

export type EmailDetail = { label: string; value: string; large?: boolean };

export type EmailParts = {
  siteUrl: string;
  title?: string;
  preheader: string;
  eyebrow?: string;
  heading: string;
  paragraphs: string[];
  details?: EmailDetail[];
  code?: string;
  action?: { label: string; href: string };
  linkFallback?: string;
  signoff?: string[];
  hero?: keyof typeof HERO;
  footer: string[];
};

const STYLE = `
:root{color-scheme:light dark;supported-color-schemes:light dark}
img{-ms-interpolation-mode:bicubic}
a{color:inherit}
@media (max-width:620px){
  .wrap{padding:16px 12px 32px!important}
  .pad{padding-left:24px!important;padding-right:24px!important}
  .head{padding-top:28px!important}
  .h1{font-size:28px!important;line-height:33px!important}
  .big{font-size:36px!important;line-height:40px!important}
  .code{font-size:30px!important;letter-spacing:6px!important}
  .fill{width:100%!important}
  .btn a{padding-left:24px!important;padding-right:24px!important}
}
@media (prefers-color-scheme:dark){
  .pg{background:${DARK.page}!important}
  .cd{background:${DARK.card}!important;border-color:${DARK.line}!important}
  .tx{color:${DARK.text}!important}
  .sf{color:${DARK.soft}!important}
  .bx{background:${DARK.box}!important;border-color:${DARK.line}!important}
  .rule{border-color:${DARK.line}!important}
  .ft{background:${DARK.footer}!important}
  .lk{color:${COLOR.leaf}!important}
}
[data-ogsc] .tx{color:${DARK.text}!important}
[data-ogsc] .sf{color:${DARK.soft}!important}
[data-ogsb] .pg{background:${DARK.page}!important}
[data-ogsb] .cd{background:${DARK.card}!important}
[data-ogsb] .bx{background:${DARK.box}!important}
[data-ogsb] .ft{background:${DARK.footer}!important}
`.replace(/\n\s*/g, "");

const spacer = (height: number) =>
  `<tr><td height="${height}" style="height:${height}px;font-size:0;line-height:0;">&nbsp;</td></tr>`;

const headingSize = (heading: string) =>
  heading.length <= 48
    ? { size: 34, line: 38 }
    : heading.length <= 90
      ? { size: 28, line: 33 }
      : { size: 22, line: 30 };

const paragraph = (text: string) =>
  `<p class="tx" style="margin:0 0 18px;font:400 16px/26px ${BODY_FONT};color:${COLOR.ink};">${multiline(text)}</p>`;

function eyebrow(label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${COLOR.violetSoft}" style="background:${COLOR.violetSoft};border-radius:100px;padding:6px 18px 6px 14px;font:500 14px/20px ${BODY_FONT};color:${COLOR.ink};"><span style="color:${COLOR.clay};font-size:14px;line-height:20px;">&#9679;</span>&nbsp;&nbsp;${escapeHtml(label)}</td></tr></table>`;
}

function detailsBlock(details: EmailDetail[]) {
  const rows = details
    .map((detail, i) => {
      const edge = i === 0 ? "" : `border-top:1px dashed ${COLOR.line};`;
      const label = `font:600 12px/16px ${BODY_FONT};letter-spacing:1.2px;text-transform:uppercase;color:${COLOR.inkSoft};`;
      if (detail.large) {
        return `<tr><td class="rule" colspan="2" style="padding:22px 24px 20px;${edge}"><div class="sf" style="${label}">${escapeHtml(detail.label)}</div><div class="big" style="padding-top:8px;font:700 44px/48px ${DISPLAY_FONT};letter-spacing:-1px;color:${COLOR.pineDeep};"><span style="display:inline-block;padding:0 14px;background:${COLOR.leaf};border-radius:16px;color:${COLOR.pineDeep};">${escapeHtml(detail.value)}</span></div></td></tr>`;
      }
      return `<tr><td class="rule sf" valign="top" width="38%" style="padding:14px 8px 14px 24px;${edge}${label}">${escapeHtml(detail.label)}</td><td class="rule tx" valign="top" style="padding:12px 24px 12px 0;${edge}font:500 16px/22px ${BODY_FONT};color:${COLOR.ink};">${multiline(detail.value)}</td></tr>`;
    })
    .join("");
  return `<table role="presentation" class="bx" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.paper}" style="background:${COLOR.paper};border:1px solid ${COLOR.line};border-radius:20px;">${rows}</table>`;
}

function codeBlock(code: string) {
  return `<table role="presentation" class="bx" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.paper}" style="background:${COLOR.paper};border:1px solid ${COLOR.line};border-radius:20px;"><tr><td align="center" class="tx code" style="padding:26px 12px;font:700 40px/44px ${DISPLAY_FONT};letter-spacing:10px;color:${COLOR.pineDeep};"><span style="user-select:all;-webkit-user-select:all;">${escapeHtml(code)}</span></td></tr></table>`;
}

function button(action: { label: string; href: string }) {
  const href = escapeHtml(action.href);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${COLOR.clayShadow}" style="background:${COLOR.clayShadow};border-radius:100px;padding:0 0 4px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td class="btn" bgcolor="${COLOR.clay}" style="background:${COLOR.clay};border:1px solid ${COLOR.clayShadow};border-radius:100px;mso-padding-alt:14px 32px;"><a href="${href}" style="display:inline-block;padding:14px 32px;font:600 16px/20px ${BODY_FONT};color:${COLOR.ink};text-decoration:none;border-radius:100px;">${escapeHtml(action.label)}</a></td></tr></table></td></tr></table>`;
}

function footerPanel(siteUrl: string, footer: string[]) {
  const [name, ...lines] = footer;
  const url = escapeHtml(siteUrl);
  const links = FOOTER_LINKS.map(
    (link) =>
      `<a class="lk" href="${url}${link.path}" style="color:${COLOR.leaf};text-decoration:underline;white-space:nowrap;">${link.label}</a>`,
  ).join("&nbsp;&nbsp;&nbsp;&nbsp;");
  const reasons = lines
    .map(
      (line) =>
        `<p style="margin:0 0 8px;font:400 13px/21px ${BODY_FONT};color:${COLOR.footerFaint};">${linkUrls(escapeHtml(line))}</p>`,
    )
    .join("");
  return `<table role="presentation" class="ft" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.pineDeep}" style="background:${COLOR.pineDeep};border-radius:28px;margin-top:12px;">
<tr><td class="pad" style="padding:32px 40px 16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle" style="padding:0 16px 0 0;"><img src="${url}/email/seal@2x.png" width="56" height="56" alt="" style="display:block;border:0;border-radius:50%;"></td>
<td valign="middle"><p style="margin:0;font:700 18px/22px ${DISPLAY_FONT};color:${COLOR.paper};">${escapeHtml(name)}</p><p style="margin:2px 0 0;font:400 14px/20px ${BODY_FONT};color:${COLOR.footerText};">${escapeHtml(LOCATION)}</p></td>
</tr></table>
</td></tr>
<tr><td class="pad" style="padding:8px 40px 4px;font:500 14px/28px ${BODY_FONT};">${links}</td></tr>
<tr><td class="pad" style="padding:16px 40px 32px;"><div style="border-top:1px solid #35503f;padding-top:20px;">${reasons}</div></td></tr>
</table>`;
}

export function renderEmail(parts: EmailParts) {
  const { siteUrl, preheader, action, footer } = parts;
  const url = escapeHtml(siteUrl);
  const hero = HERO[parts.hero ?? "warm"];
  const { size, line } = headingSize(parts.heading);
  const lines: string[] = [
    `<tr><td class="pad" style="padding:40px 40px 0;">`,
    parts.eyebrow
      ? `${eyebrow(parts.eyebrow)}<div style="height:20px;line-height:20px;font-size:0;">&nbsp;</div>`
      : "",
    `<h1 class="tx h1" style="margin:0;font:700 ${size}px/${line}px ${DISPLAY_FONT};letter-spacing:-0.02em;color:${COLOR.ink};">${multiline(parts.heading)}</h1>`,
    `<img src="${url}/email/squiggle@2x.png" width="128" height="27" alt="" style="display:block;border:0;margin:14px 0 0;">`,
    `<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>`,
    parts.paragraphs.map(paragraph).join("\n"),
    parts.details?.length
      ? `<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${detailsBlock(parts.details)}<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>`
      : "",
    parts.code
      ? `<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${codeBlock(parts.code)}<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>`
      : "",
    action
      ? `<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${button(action)}<div style="height:28px;line-height:28px;font-size:0;">&nbsp;</div>`
      : "",
    parts.linkFallback
      ? `<p class="sf" style="margin:0 0 18px;font:400 14px/22px ${BODY_FONT};color:${COLOR.inkSoft};">If the button does not work, copy this link into your browser.<br><a class="lk" href="${escapeHtml(parts.linkFallback)}" style="color:${COLOR.pineDeep};word-break:break-all;">${escapeHtml(parts.linkFallback)}</a></p>`
      : "",
    parts.signoff?.length
      ? `<p class="tx" style="margin:8px 0 0;font:700 18px/26px ${DISPLAY_FONT};color:${COLOR.ink};">${parts.signoff.map(escapeHtml).join("<br>")}</p>`
      : "",
    `</td></tr>`,
    spacer(40),
  ];
  return `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<title>${escapeHtml(parts.title ?? "Sharing & Circular")}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><![endif]-->
<style>${STYLE}</style>
</head>
<body class="pg" style="margin:0;padding:0;width:100%;background:${COLOR.paper};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${COLOR.paper};mso-hide:all;">${escapeHtml(preheader)}${"&#847;&zwnj;&nbsp;&#8199;&#65279;".repeat(120)}</div>
<table role="presentation" class="pg" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.paper}" style="background:${COLOR.paper};">
<tr><td class="wrap" align="center" style="padding:24px 16px 48px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" class="fill" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td class="head" align="left" style="padding:8px 0 20px;"><a href="${url}" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:1px solid ${COLOR.line};border-radius:40px;"><tr><td valign="middle" style="padding:8px 4px 8px 8px;"><img src="${url}/email/seal@2x.png" width="40" height="40" alt="" style="display:block;border:0;border-radius:50%;"></td><td valign="middle" style="padding:8px 20px 8px 8px;font:700 16px/20px ${DISPLAY_FONT};color:${COLOR.ink};text-decoration:none;">${escapeHtml(ORGANIZATION)}</td></tr></table></a></td></tr>
<tr><td>
<table role="presentation" class="cd" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.card}" style="background:${COLOR.card};border:1px solid ${COLOR.line};border-radius:28px;overflow:hidden;">
<tr><td bgcolor="${COLOR.leaf}" style="background:${COLOR.leaf};font-size:0;line-height:0;text-align:center;"><img src="${url}/email/${hero.file}" width="600" height="${hero.height}" alt="${escapeHtml(hero.alt)}" style="display:block;width:100%;height:auto;border:0;font:500 14px/${hero.height}px ${BODY_FONT};color:${COLOR.pineDeep};"></td></tr>
${lines.filter(Boolean).join("\n")}
</table>
</td></tr>
<tr><td>
${footerPanel(siteUrl, footer)}
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

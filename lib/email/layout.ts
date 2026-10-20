const COLOR = {
  paper: "#f4f0e5",
  card: "#ffffff",
  ink: "#14261d",
  inkSoft: "#45564b",
  pineDeep: "#1b3428",
  leaf: "#d6e59a",
  clay: "#e8722c",
};

const FONT = `-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif`;

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ENTITIES[char]);

const paragraph = (text: string) =>
  `<p style="margin:0 0 16px;font:16px/1.55 ${FONT};color:${COLOR.ink};">${escapeHtml(text).replace(/\n/g, "<br>")}</p>`;

export type EmailParts = {
  siteUrl: string;
  preheader: string;
  paragraphs: string[];
  action?: { label: string; href: string };
  footer: string[];
};

export function renderEmail(parts: EmailParts) {
  const { siteUrl, preheader, paragraphs, action, footer } = parts;
  const button = action
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;"><tr><td bgcolor="${COLOR.clay}" style="border-radius:100px;"><a href="${escapeHtml(action.href)}" style="display:inline-block;padding:14px 28px;font:bold 16px/1 ${FONT};color:${COLOR.ink};text-decoration:none;border-radius:100px;">${escapeHtml(action.label)}</a></td></tr></table>`
    : "";
  const footerHtml = footer
    .map(
      (line) =>
        `<p style="margin:0 0 6px;font:13px/1.5 ${FONT};color:${COLOR.inkSoft};">${escapeHtml(line)}</p>`,
    )
    .join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>Sharing &amp; Circular</title>
</head>
<body style="margin:0;padding:0;background:${COLOR.paper};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${COLOR.paper};mso-hide:all;">${escapeHtml(preheader)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.paper}">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLOR.card}" style="width:100%;max-width:600px;background:${COLOR.card};border-radius:16px;">
<tr><td align="center" style="padding:28px 32px 20px;border-bottom:4px solid ${COLOR.leaf};"><img src="${escapeHtml(siteUrl)}/images/site-logo-full.png" width="72" height="72" alt="Sharing &amp; Circular" style="display:block;border:0;"></td></tr>
<tr><td style="padding:32px 32px 16px;">
${paragraphs.map(paragraph).join("\n")}
${button}
</td></tr>
<tr><td style="padding:16px 32px 28px;border-top:1px solid ${COLOR.paper};">${footerHtml}</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`;
}

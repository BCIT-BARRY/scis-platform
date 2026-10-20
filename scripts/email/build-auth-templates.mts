import { writeFileSync } from "node:fs";
import {
  AUTH_TEMPLATES,
  authTemplateHtml,
} from "../../lib/email/auth-templates";

for (const name of Object.keys(AUTH_TEMPLATES)) {
  writeFileSync(`supabase/templates/${name}.html`, authTemplateHtml(name));
}

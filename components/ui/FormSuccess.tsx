import type { ReactNode } from "react";
import { Icon } from "@/components/site/Decor";

export function FormSuccess({
  icon,
  title,
  actions,
  children,
}: {
  icon: "mail" | "check" | "heart";
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="form-success" data-form-success>
      <span className="form-success-art" aria-hidden="true">
        <span className="tile tile-leaf form-success-tile">
          <Icon name={icon} size={44} />
        </span>
      </span>
      <h2 className="form-success-title">{title}</h2>
      <div className="form-success-body">{children}</div>
      {actions && <div className="form-success-actions">{actions}</div>}
    </div>
  );
}

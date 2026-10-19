import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

// Splits plain text into word boxes so line gaps stay even when it wraps.
function flatten(children: ReactNode, path = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child, index): ReactNode[] => {
    const key = `${path}${index}`;
    if (typeof child === "string") {
      return child
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word, i) => <span key={`${key}-${i}`}>{word}</span>);
    }
    if (isValidElement(child) && child.type === Fragment) {
      const fragment = child as ReactElement<{ children?: ReactNode }>;
      return flatten(fragment.props.children, `${key}-`);
    }
    return [child];
  });
}

export function Heading({
  as: Tag = "h2",
  id,
  align = "start",
  className = "",
  children,
}: {
  as?: "h1" | "h2" | "h3";
  id?: string;
  align?: "start" | "center";
  className?: string;
  children: ReactNode;
}) {
  const classes = ["heading", align === "center" && "heading-center", className]
    .filter(Boolean)
    .join(" ");
  return (
    <Tag id={id} className={classes}>
      {flatten(children).map((item, index) => (
        <Fragment key={index}>
          {index > 0 ? " " : null}
          {item}
        </Fragment>
      ))}
    </Tag>
  );
}

import { RESOURCE_TYPE_LABEL } from "@/lib/domain/catalog";
import type { Resource } from "@/lib/data";
import styles from "./ResourceCard.module.css";

const ACTION = {
  guide: "Download guide",
  webinar: "Watch recording",
  toolkit: "Download toolkit",
};

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className={`${styles.card} ${styles[resource.type]}`}>
      <div className={styles.top}>
        <p className={styles.meta}>
          <span className={styles.type}>
            {RESOURCE_TYPE_LABEL[resource.type]}
          </span>
          <span className={styles.topic}>{resource.topic}</span>
        </p>
        <h3 className={styles.title}>{resource.title}</h3>
      </div>
      <div className={styles.bottom}>
        <p className={styles.desc}>{resource.description}</p>
        <div className={styles.action}>
          {resource.url ? (
            <a
              href={resource.url}
              className="link-arrow"
              target="_blank"
              rel="noopener noreferrer"
            >
              {ACTION[resource.type]}
              <span className="visually-hidden">
                : {resource.title} (opens in a new tab)
              </span>
            </a>
          ) : (
            <p className="pill pill-soon">Coming soon</p>
          )}
        </div>
      </div>
    </article>
  );
}

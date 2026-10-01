import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1>SCIS Platform</h1>

          <p>
            Community infrastructure platform for the Sharing and Circular
            Innovations Society.
          </p>

          <p>BCIT ACIT 3900 Team 6</p>
        </div>
      </main>
    </div>
  );
}

import { ReportForm } from "@/components/ReportForm";

export default function Home() {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden />
          <div>
            <p className="brand">San Marcos SMTX PoC</p>
            <p className="brand-sub">Citizen report → Ground Intelligence watchpoint</p>
          </div>
        </div>
        <p className="org">Demo dashboard</p>
      </header>

      <main className="stage">
        <section className="hero-copy">
          <h1>Report a city issue</h1>
          <p>
            File a pothole, sign, or maintenance request. On submit we create a Samsara
            Ground Intelligence watchpoint so dashcams can verify it automatically.
          </p>
        </section>

        <section className="form-panel" aria-label="New report">
          <ReportForm />
        </section>
      </main>
    </div>
  );
}

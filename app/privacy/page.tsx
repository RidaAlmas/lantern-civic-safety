// Plain-language privacy notice. Set CONTACT_EMAIL, and have it reviewed before relying on it.
const CONTACT_EMAIL = "your-email@example.com";

export const metadata = { title: "Privacy | Lantern" };

export default function Privacy() {
  return (
    <main>
      <a href="/" style={{ color: "var(--accT)" }}>Back to Lantern</a>
      <h1>Privacy</h1>
      <p>Lantern is a student project for safer streets. This page explains what it stores and what it does not.</p>
      <div className="card"><b>Reports</b><p>You can report without an account. A report stores the area, the problem type, what you chose, and any text you write. The text, your role and the incident type are never shown publicly. The public map shows only the area, the problem category, how many people confirmed it and how long it has been open.</p></div>
      <div className="card"><b>Anonymous by default</b><p>Reports are anonymous unless you choose to attach your account. If you choose anonymous, the database stores no link to you.</p></div>
      <div className="card"><b>Signing in</b><p>If you sign in with Google, Lantern receives your account ID and email address from Google. They are used to make sure each person can confirm a problem or vote on a fix once. They are not shown to other users.</p></div>
      <div className="card"><b>Trusted contacts and trips</b><p>Contacts, trips and your language choice are saved only in your own browser. They are not sent to Lantern. If you share a trip, you send the message yourself from your own phone.</p></div>
      <div className="card"><b>Location</b><p>Lantern asks for your location only when you start a trip, and only to put a map link in the message you send. It is not stored by Lantern.</p></div>
      <div className="card"><b>What Lantern does not do</b><p>It does not sell data, show advertising or track people live. Retention rules for old reports are not defined yet.</p></div>
      <div className="card"><b>Contact</b><p>To ask about your data or to ask for something to be removed, email {CONTACT_EMAIL}.</p></div>
    </main>
  );
}

"use client";
type T = (k: string, v?: Record<string, string | number>) => string;
// General information only. Have a women's legal-aid group review this text before public use, then translate it.
export default function Support({ go }: { t: T; go: (tab: string) => void }) {
  const C = ({ h, p }: { h: string; p: string }) => <div className="card"><b>{h}</b><p>{p}</p></div>;
  return (<>
    <h1>After harassment</h1>
    <p>What happened is not your fault. You decide what to do next. This is general information, not legal advice.</p>
    <C h="1. Get to a safe place" p="Move to a busy, well-lit place or a safe space. Call someone you trust to stay with you." />
    <a className="sos fill" href="tel:112">Call 112 emergency</a><a className="sos" href="tel:181">Call 181 women’s helpline</a>
    <C h="2. Keep what you can" p="Save messages, photos, the time and place, and any witness details. Write down what happened soon, while you remember it. Don’t delete anything." />
    <C h="3. If you were hurt" p="Get medical care. A hospital can also guide you on reporting." />
    <C h="4. Reporting" p="You can report at any police station, even outside the area where it happened (a Zero FIR). You can ask for a woman officer to take your statement. If it happened online, you can report at cybercrime.gov.in. Telangana Police also runs SHE Teams for women’s safety: look up the current contact on the official Telangana Police website." />
    <C h="5. Look after yourself" p="Talk to someone you trust. A counsellor or helpline can help. It’s okay to take time, and it’s okay to not report." />
    <C h="6. Help get the place fixed" p="Reporting on Lantern helps get a street fixed and shows where problems are. It does not replace a police report." />
    <button onClick={() => go("Report")}>Report on Lantern</button>
    <p>Check phone numbers and rules on official websites before relying on them.</p>
  </>);
}

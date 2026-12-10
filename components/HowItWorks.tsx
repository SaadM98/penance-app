const STEPS = [
  { n: "1", title: "File the debt", body: "Money or favours. Pick who owes who in a shared Court, joined with a code or QR. No sign-up." },
  { n: "2", title: "Get sentenced", body: "The AI Judge cooks up funny forfeits to work it off: push-ups, dishes, karaoke." },
  { n: "3", title: "Plead or prove it", body: "Argue your case for a lighter sentence, or snap a photo and the Judge reviews the evidence." },
  { n: "4", title: "Couples? Call the Mediator", body: "Both sides tell their story. The Judge rules fairly. Nobody is the villain." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="mx-auto w-full max-w-5xl px-5 pb-16">
      <h2 id="how-heading" className="display text-4xl">
        What is this?
      </h2>
      <p className="mt-3 max-w-2xl text-lg">
        Penance is a tiny courtroom for the debts between friends, couples and roommates. File it, get sentenced by an
        unhinged AI Judge, and work it off. Nobody is ever really in trouble.
      </p>
      <ol className="mt-8 grid gap-5 sm:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={s.n} className={`cartoon-card bg-white p-5 ${i % 2 ? "rotate-1" : "-rotate-1"}`}>
            <span className="display text-3xl text-tomato">{s.n}.</span>{" "}
            <span className="display text-2xl">{s.title}</span>
            <p className="mt-2">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

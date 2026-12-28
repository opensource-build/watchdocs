import { faq, pageMetadata, repository } from "@/lib/discovery"

export const metadata = pageMetadata("/guide")

const schema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
}

export default function Guide() {
  return (
    <main className="min-h-dvh bg-background pb-16 text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <header className="bg-[#102e41] text-white">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <nav className="mb-10 flex flex-wrap justify-between gap-4 font-semibold text-teal-200">
            <a className="hover:underline" href="/">WatchDocs · Open workspace</a>
            <a className="hover:underline" href={repository}>GitHub</a>
          </nav>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">CCTV site surveys and network diagrams</h1>
          <p className="mt-4 leading-7 text-slate-200">
            WatchDocs helps installers trace a camera to its switch port and give the next technician an
            editable floor plan. Try the fictional East Annex installation before starting your own.
          </p>
        </div>
      </header>
      <article className="mx-auto max-w-3xl space-y-5 px-6 pt-9 leading-7">
        <h2 className="text-2xl font-semibold">Map a camera to a switch</h2>
        <ol className="list-decimal space-y-3 pl-6 marker:font-semibold">
          <li>Save any edits before choosing <strong>New survey</strong>. Open <strong>Plan</strong> and select a floor plan.</li>
          <li>Choose a camera and a switch from <strong>Equipment</strong>. Drag each symbol into place and enter the device labels.</li>
          <li>Choose <strong>Connect</strong>, select a cable type and click the camera, then the switch. Label the run with the destination port.</li>
          <li>Review the route in <strong>2.5D</strong>. Return to <strong>2D</strong> to edit or save the project. Export an SVG for the site report.</li>
        </ol>
        <p>
          <a className="font-medium underline underline-offset-4" href="/east-annex.json" download>Download the East Annex example (JSON)</a>
        </p>
        <h2 className="pt-7 text-2xl font-semibold" id="faq">Frequently asked questions</h2>
        {faq.map(({ question, answer }) => (
          <section key={question} className="border-t pt-5">
            <h3 className="mb-2 text-lg font-semibold">{question}</h3>
            <p>{answer}</p>
          </section>
        ))}
      </article>
    </main>
  )
}

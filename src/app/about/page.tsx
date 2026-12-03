import { PageHeader } from "@/components/ui/kit";
import asron from "@/data/asron.json";

export const metadata = { title: "About ASRON" };

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About ASRON" sub={asron.mission} />
      <section className="glass mb-10 p-8"><h2 className="font-display text-xl font-semibold">Our vision</h2><p className="mt-2 max-w-2xl text-lg text-muted">{asron.vision}</p></section>
      <h2 className="mb-4 font-display text-xl font-semibold">What we do</h2>
      <div className="mb-10 grid gap-5 md:grid-cols-3">
        {asron.programs.map((p) => <div key={p.title} className="glass p-5"><h3 className="font-display font-medium text-cyan-glow">{p.title}</h3><p className="mt-2 text-sm text-muted">{p.text}</p></div>)}
      </div>
      <h2 className="mb-4 font-display text-xl font-semibold">Team</h2>
      <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {asron.team.map((t) => <div key={t.role} className="glass p-5"><div className="mb-3 size-14 rounded-full bg-gradient-to-br from-indigo-glow to-cyan-glow" /><p className="font-medium">{t.name}</p><p className="text-sm text-muted">{t.role}</p></div>)}
      </div>
      <section className="glass flex flex-wrap items-center justify-between gap-4 p-8">
        <p className="font-display text-xl font-semibold">Build the next chapter with us.</p>
        <a href={`mailto:${asron.contact.email}`} className="rounded-lg bg-indigo-glow px-5 py-2.5 font-medium text-white hover:brightness-110">{asron.contact.cta}</a>
      </section>
    </>
  );
}

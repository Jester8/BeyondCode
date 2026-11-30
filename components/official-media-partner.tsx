import Image from 'next/image';

export function OfficialMediaPartner() {
  return (
    <article className="grid gap-5 rounded-3xl border border-black/[0.08] bg-white p-4 text-ink sm:grid-cols-[200px_1fr] sm:items-center sm:p-5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white">
        <Image
          src="/assets/dave-adullam.png"
          alt="Dave Adullam"
          fill
          sizes="(max-width: 640px) 100vw, 200px"
          className="object-contain p-2"
        />
      </div>
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-violet">
          Official media partner
        </p>
        <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          Dave Adullam
        </h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-black/60 sm:text-base">
          We’re proud to have Dave Adullam supporting Beyond Code 2027 as our
          official media partner.
        </p>
      </div>
    </article>
  );
}

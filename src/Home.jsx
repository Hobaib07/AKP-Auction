export default function Home() {
  return (
    <section className="box grid items-center gap-6 border-2 md:grid-cols-[3fr_2fr] md:p-10">
      <div>
        <span className="tag">Annihilator FC • Accord Brothers</span>
        <h1 className="mt-4 text-5xl md:text-7xl">Accord Kazemi Palace</h1>
        <h2 className="border-b-2 border-white pb-4 text-3xl text-ice md:text-5xl">Intra Football Tournament 2026</h2>
        <div className="my-4 grid gap-3 sm:grid-cols-2">
          <div className="box"><span className="tag">Presented by</span><h3 className="text-2xl">Accord Kazemi Palace Owner’s Association</h3><p className="text-ice">Official patron & sponsor</p></div>
          <div className="rounded-xl bg-ice p-4 text-night"><p className="font-bold">ORGANIZED BY</p><h3 className="text-3xl">Accord Brothers</h3><p>Tournament arrangement & management</p></div>
        </div>
        <div className="box mb-3"><p className="text-ice">Special hospitality & fellowship</p><p className="text-xl font-bold">GRAND DINNER NIGHT & GET-TOGETHER FOR GUESTS & PLAYERS</p></div>
        <p className="box text-2xl font-bold">UNITY • PASSION • BROTHERHOOD ON THE PITCH</p>
      </div>
      <img src="/logo.png" alt="Annihilator FC crest, established 2023" className="mx-auto w-full max-w-sm rounded-full" />
    </section>
  )
}

const steps = [
  {
    title: "加官方帳號",
    detail: "用 QR Code 或好友分享連結加入澄室清潔。",
  },
  {
    title: "完成綁定",
    detail: "在對話傳送「註冊客戶」，留下姓名與手機。",
  },
  {
    title: "回報需求",
    detail: "告訴我們地址與希望時段，我們會安排清潔員。",
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-full flex-1 flex-col overflow-hidden">
      <div className="hero-atmosphere pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230f766e' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        }}
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6 sm:px-10">
        <p className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-brand-deep">
          澄室清潔
        </p>
        <p className="text-sm text-muted">LINE 官方帳號服務頁</p>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-16 sm:px-10">
        <section className="flex min-h-[72vh] flex-col justify-center gap-8 py-10">
          <div className="animate-rise max-w-3xl">
            <p className="brand-sheen font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight sm:text-7xl">
              澄室清潔
            </p>
          </div>
          <div className="animate-rise-delay max-w-2xl space-y-4">
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-medium leading-tight text-brand-deep sm:text-4xl">
              乾淨的空間，從 LINE 一則訊息開始
            </h1>
            <p className="max-w-xl text-lg leading-8 text-muted">
              你已透過官方帳號來到這裡。回到對話完成註冊，就能開始預約居家與空間清潔。
            </p>
          </div>
          <div className="animate-rise-late flex flex-wrap gap-3">
            <a
              href="#how"
              className="inline-flex h-12 items-center justify-center rounded-md bg-brand px-6 text-sm font-medium text-white transition hover:bg-brand-deep"
            >
              看預約流程
            </a>
            <p className="flex h-12 items-center text-sm text-muted">
              在 LINE 傳「網站」可再次開啟本頁
            </p>
          </div>
        </section>

        <section id="how" className="border-t border-[var(--line)] py-16">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-brand-deep sm:text-3xl">
            三步驟開始接洽
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-muted">
            不用搜尋專屬 ID，用官方帳號對話就能完成綁定與預約溝通。
          </p>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="space-y-3">
                <p className="font-[family-name:var(--font-display)] text-4xl font-medium text-accent/80">
                  0{index + 1}
                </p>
                <h3 className="text-lg font-medium text-brand-deep">{step.title}</h3>
                <p className="text-sm leading-6 text-muted">{step.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-[var(--line)] py-16">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium text-brand-deep sm:text-3xl">
            服務範圍
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-muted">
            先從常見居家與空間清潔開始，細節與報價在 LINE 一對一確認。
          </p>
          <ul className="mt-8 grid gap-4 text-brand-deep sm:grid-cols-3">
            {["定期居家清潔", "搬家前後整理", "辦公室空間維護"].map((item) => (
              <li
                key={item}
                className="border-l-2 border-brand/40 pl-4 text-base font-medium leading-7"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

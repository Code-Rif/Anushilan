export const metadata = {
  title: "অনুশীলন | সরকারি চাকরির প্রস্তুতি",
  description: "বাংলায় সরকারি চাকরির পরীক্ষার প্রস্তুতি ও নমুনা প্রশ্ন।",
};

export default function Home() {
  return (
    <main lang="bn" className="min-h-screen bg-stone-50 px-6 py-12 text-stone-900">
      <div className="mx-auto max-w-2xl">
        <header className="border-b border-emerald-800 pb-5">
          <p className="text-2xl font-bold text-emerald-800">অনুশীলন</p>
        </header>

        <h1 className="mt-12 text-4xl font-bold leading-snug">
          সরকারি চাকরির প্রস্তুতি
        </h1>
        <p className="mt-4 text-lg leading-8 text-stone-700">
          আজকের নমুনা প্রশ্নটি দিয়ে শুরু করো। আগে নিজে সমাধান করো,
          তারপর উত্তরের সঙ্গে মিলিয়ে দেখো।
        </p>

        <section className="mt-8 rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-semibold text-emerald-800">নমুনা প্রশ্ন · গণিত</h2>
          <p className="mt-3 text-xl leading-8">
            একটি বইয়ের দাম ৪০০ টাকা। ১৫% ছাড়ে বইটির দাম কত হবে?
          </p>

          <details className="mt-5 border-t border-stone-200 pt-4">
            <summary className="cursor-pointer font-semibold text-emerald-800">
              উত্তর ও ব্যাখ্যা দেখো
            </summary>
            <p className="mt-3 leading-7">
              উত্তর ৩৪০ টাকা। ৪০০ টাকার ১৫% হলো ৬০ টাকা।
              তাই ছাড়ের পর দাম ৪০০ − ৬০ = ৩৪০ টাকা।
            </p>
          </details>
        </section>
      </div>
    </main>
  );
}
"use client";

import { useState } from "react";
import { useCopy } from "./site-shell";

export default function DiscountExplorer() {
  const { language } = useCopy();
  const [discount, setDiscount] = useState(15);
  const bn = language === "bn";
  const number = new Intl.NumberFormat(bn ? "bn-BD" : "en");
  const money = (n: number) => bn ? `${number.format(n)} টাকা` : `${n} taka`;
  const savings = 4 * discount;

  return <section className="discount-lab" aria-labelledby="discount-title">
    <h3 id="discount-title">{bn ? "ছাড় বদলে হিসাব দেখো" : "Explore the discount"}</h3>
    <div className="discount-control">
      <label htmlFor="book-discount">{bn ? "বইয়ের দামে ছাড়" : "Discount on the book"}</label>
      <b aria-hidden="true">{number.format(discount)}%</b>
    </div>
    <input id="book-discount" type="range" min="0" max="100" step="1" value={discount}
      aria-valuetext={`${number.format(discount)}%`} onChange={event => setDiscount(Number(event.target.value))} />
    <div className="price-strip" aria-hidden="true"><i style={{ width: `${100 - discount}%` }} /></div>
    <output htmlFor="book-discount" className="price-key">
      <span>{bn ? "দিতে হবে" : "You pay"} <strong>{money(400 - savings)}</strong></span>
      <span>{bn ? "সাশ্রয়" : "You save"} <strong>{money(savings)}</strong></span>
    </output>
  </section>;
}

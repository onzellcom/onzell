"use strict";
const isSpanish=document.documentElement.lang.toLowerCase().startsWith("es");
const tr=(en,es)=>isSpanish?es:en;
(async()=>{const status=document.getElementById("offer-status"),grid=document.getElementById("offer-grid");
const message=t=>status.textContent=t;
try{
 const response=await fetch("/data/approved-offers.json",{cache:"no-store"});if(!response.ok)throw Error("Offer catalog unavailable");
 const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.offers))throw Error("Unexpected catalog format");
 const now=Date.now();let count=0;
 for(const entry of data.offers){
  if(!entry||entry.status!=="active"||entry.merchantApproved!==true||entry.networkApproved!==true)continue;
  if(!entry.title||!entry.merchantName||!entry.merchantId||!entry.network||!entry.affiliateUrl||!entry.reviewedAt)continue;
  if(entry.validUntil&&Date.parse(entry.validUntil)<now)continue;
  if(!Number.isFinite(Date.parse(entry.reviewedAt)))continue;
  let target;try{target=new URL(entry.affiliateUrl)}catch{continue}
  if(target.protocol!=="https:"||target.username||target.password)continue;
  const card=document.createElement("article");card.className="offer";
  if(entry.imageUrl){try{const imgUrl=new URL(entry.imageUrl);if(imgUrl.protocol==="https:"){const img=document.createElement("img");img.src=imgUrl.href;img.loading="lazy";img.alt=entry.imageAlt||(tr("Product photo for ","Fotografía del producto ")+entry.title);card.append(img)}}catch{}}
  const merchant=document.createElement("div");merchant.className="merchant";merchant.textContent=entry.merchantName;card.append(merchant);
  const title=tr(entry.title,entry.titleEs||entry.title);
  const summary=tr(entry.summary,entry.summaryEs||entry.summary);
  const heading=document.createElement("h2");heading.textContent=title;card.append(heading);
  if(summary){const p=document.createElement("p");p.textContent=summary;card.append(p)}
  const link=document.createElement("a");link.className="button";link.href=target.href;link.rel="sponsored noopener noreferrer";link.target="_blank";link.textContent=tr("Visit merchant (paid link)","Visitar tienda (enlace de afiliado)");card.append(link);
  const note=document.createElement("small");note.textContent=tr("Confirm price, availability and shipping directly with the merchant.","Confirma el precio, la disponibilidad y el envío directamente con el comercio.");card.append(note);
  grid.append(card);count++;
 }
 message(count?(isSpanish?count+" recomendaciones de comercios colaboradores disponibles.":count+" approved merchant recommendation"+(count===1?"":"s")+" available."):tr("Our partner collections are being prepared. Explore the magazine while we verify merchant approvals.","Estamos preparando nuestras selecciones de colaboradores. Mientras tanto, explora la revista."));
}catch{message(tr("Our partner collections are being prepared. Browse our magazine while offers are being verified.","Estamos preparando nuestras recomendaciones. Explora la revista mientras verificamos las ofertas."));}
})();
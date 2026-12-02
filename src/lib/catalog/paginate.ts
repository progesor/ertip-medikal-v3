import { comparisonPaginationScript } from "./comparisonPagination";
// Plain JavaScript shared by server-side preview and PDF layout.
export const catalogPaginationScript = String.raw`
async function paginateCatalog() {
  await Promise.race([document.fonts.ready, new Promise((_, reject) => setTimeout(() => reject(Error("Font timeout")), 15000))]);
  await Promise.all(Array.from(document.images).map(image => image.decode().catch(() => undefined)));
  const root = document.getElementById("pages");
  const sheetTemplate = document.getElementById("page-template");
  const faults = [];
  const sections = new Map();
  let serial = 0;
  const adaptive = document.body.dataset.adaptive === "true";
  const overflow = node => node.scrollHeight > node.clientHeight + 2 || node.scrollWidth > node.clientWidth + 2;
  function identify(sheet, plan) {
    sheet.id = "catalog-page-" + (++serial);
    const anchor=document.createElement("span");anchor.id=sheet.id+"-top";
    anchor.style.cssText="position:absolute;top:0;left:0;width:1px;height:1px";
    sheet.prepend(anchor);sheet.dataset.anchor=anchor.id;
    sheet.dataset.plan = plan.dataset.plan || "";
    sheet.dataset.title = plan.dataset.title || "";
    sheet.dataset.kind = plan.dataset.kind;
    if(Number(plan.dataset.fit)>0) sheet.dataset.fit=plan.dataset.fit;
    sheet.style.setProperty("--accent",plan.dataset.accent);
    sheet.dataset.colorStyle = plan.dataset.colorStyle || "classic";
    for (const declaration of (plan.dataset.colors || "").split(";")) {
      const [key,value] = declaration.split(":");
      if(key && value) sheet.style.setProperty(key,value);
    }
    sheet.style.setProperty("--image-scale",plan.dataset.imageScale+"%");
    if (sheet.dataset.title && !sections.has(sheet.dataset.title)) sections.set(sheet.dataset.title, sheet);
  }
  function newSheet(plan, capacity, layout) {
    const sheet = sheetTemplate.content.firstElementChild.cloneNode(true);
    identify(sheet, plan);
    sheet.classList.add("layout-" + layout);
    sheet.dataset.capacity=String(capacity);
    if (capacity >= 6) sheet.classList.add("dense");
    const columns = layout === "grid" ? (capacity === 1 ? 1 : capacity >= 5 ? 3 : 2) : 1;
    const rows = Math.ceil(capacity / columns);
    const grid = sheet.querySelector(".cards");
    grid.style.setProperty("--cols", columns);
    grid.style.setProperty("--rows", rows);
    root.appendChild(sheet);
    if(Number(plan.dataset.fit)>=2) {
      const note=document.createElement("p");note.className="comparison-note";
      const en=document.documentElement.lang==="en";
      note.textContent=Number(plan.dataset.fit)>=5
        ? (en?"Demo: abbreviated names/codes, if any, appear in full in the appendix.":"Demo: kısaltılan ürün adı/kodu varsa tam hali ek ürün listesindedir.")
        : (en?"Demo: descriptions and specifications are condensed to fit this layout.":"Demo: açıklama ve teknik bilgiler bu yerleşime göre özetlenmiştir.");
      sheet.appendChild(note);
    }
    if ((document.body.dataset.bands === "true" || plan.dataset.forceBand === "true") && plan.dataset.title) {
      const band = document.createElement("div"); band.className = "section-band";
      const title = document.createElement("h2"); title.textContent = plan.dataset.title;
      band.appendChild(title); grid.before(band); sheet.classList.add("has-band");
    }
    const cardHeight = (grid.clientHeight - Math.max(0, rows-1)*19) / rows;
    grid.style.setProperty("--visual", Math.max(36, Math.min(200, cardHeight * (layout === "rows" ? .8 : .30))) + "px");
    return {sheet, grid};
  }
  function discard(current) {
    for (const [title,sheet] of sections) if (sheet===current.sheet) sections.delete(title);
    current.sheet.remove();
  }
  function compose(current) {
    const cards = Array.from(current.grid.children);
    const columns = Number(current.grid.style.getPropertyValue("--cols"));
    const horizontal = current.sheet.classList.contains("layout-rows");
    if (columns>1) {
      current.grid.style.gridTemplateColumns="repeat(6,minmax(0,1fr))";
      for (let i=0;i<cards.length;i+=columns) {
        const row=cards.slice(i,i+columns);
        for (const card of row) card.style.gridColumn="span "+(6/row.length);
      }
    }
    for (let i=0;i<cards.length;i+=columns) {
      const row = cards.slice(i,i+columns);
      for (const card of row) card.querySelector(".card-heading").style.minHeight="0";
      const heading = Math.max(...row.map(card=>card.querySelector(".card-heading").getBoundingClientRect().height));
      let sharedVisual=Infinity;
      for (const card of row) {
        card.querySelector(".card-heading").style.minHeight=heading+"px";
        const body=card.querySelector(".card-body"), visual=card.querySelector(".visual"), copy=card.querySelector(".copy");
        if (!visual) continue;
        if (horizontal) {
          const img=visual.querySelector("img");
          const ratio=img?.naturalWidth && img.naturalHeight ? img.naturalWidth/img.naturalHeight : 1;
          visual.style.height=Math.min(body.clientHeight,Math.max(135,visual.clientWidth/ratio+24))+"px";
          visual.style.maxHeight="none";
        } else {
          const gap=parseFloat(getComputedStyle(body).rowGap)||0;
          const available=body.clientHeight-copy.scrollHeight-gap-2;
          // Reserve a recognisable image; reduce the number of products before making it a thumbnail.
          if (available < 76) return false;
          visual.style.height=available+"px";
          sharedVisual=Math.min(sharedVisual,available);
        }
      }
      if (!horizontal) for (const card of row) card.querySelector(".visual").style.height=sharedVisual+"px";
    }
    return cards.every(card=>!overflow(card) && !overflow(card.querySelector(".card-body")) && !overflow(card.querySelector(".copy")));
  }
  function fit(card) {
    if (adaptive) return compose({sheet:card.closest(".sheet"),grid:card.parentElement});
    if (!overflow(card)) return true;
    card.classList.add("tight");
    const visual = card.querySelector(".visual");
    if (visual && !card.closest(".layout-spotlight")) visual.style.height = Math.max(32, visual.getBoundingClientRect().height*.65) + "px";
    return !overflow(card);
  }
  function fullProduct(original, plan) {
    let current = newSheet(plan, 1, "spotlight");
    let card = original.cloneNode(true);
    current.grid.appendChild(card);
    if (fit(card)) return;
    const units = Array.from(card.querySelector(".copy").children).map(unit=>unit.cloneNode(true));
    card.querySelector(".copy").replaceChildren();
    let placed = 0;
    for (const unit of units) {
      card.querySelector(".copy").appendChild(unit);
      if (!fit(card) && placed > 0) {
        unit.remove();
        current = newSheet(plan, 1, "spotlight");
        card = original.cloneNode(true);
        card.querySelector(".copy").replaceChildren();
        const note = document.createElement("small");
        note.className = "continuation";
        note.textContent = document.documentElement.lang === "en" ? "Technical specifications · continued" : "Teknik özellikler · devamı";
        card.querySelector(".card-heading").appendChild(note);
        current.grid.appendChild(card);
        card.querySelector(".copy").appendChild(unit);
        placed = 0;
      }
      if (!fit(card)) faults.push(card.querySelector("h2").textContent);
      placed++;
    }
  }
  async function modularPage(plan, single = false) {
    const modules = Array.from(plan.content.children);
    const entries = modules.flatMap(module => Array.from(module.querySelectorAll(".card")).map(card => ({module,card})));
    const capacity = Number(plan.dataset.density);
    async function attempt(batch) {
      const copyPlan = {dataset:{...plan.dataset,title:""}};
      const current = newSheet(copyPlan,batch.length,"grid");
      current.sheet.dataset.title = plan.dataset.title || "";
      if(document.body.dataset.comparison === "true") current.sheet.querySelector(".page-head span").textContent=plan.dataset.title;
      current.sheet.classList.add("modular");
      current.grid.className = "module-stack";
      current.grid.removeAttribute("style");
      const groups=[];
      for (const entry of batch) {
        let group=groups[groups.length-1];
        if (!group || group.source !== entry.module) {
          const section=entry.module.cloneNode(false);
          section.classList.add("layout-"+entry.module.dataset.layout);
          if (batch.length>=6) section.classList.add("dense");
          section.appendChild(entry.module.querySelector(".module-heading").cloneNode(true));
          const grid=document.createElement("div"); grid.className="cards";
          const columns=entry.module.dataset.layout==="rows" ? 1 : Number(entry.module.dataset.columns);
          grid.style.setProperty("--cols",columns);
          section.appendChild(grid);current.grid.appendChild(section);
          group={source:entry.module,section,grid,columns};groups.push(group);
        }
        group.grid.appendChild(entry.card.cloneNode(true));
      }
      await Promise.all(Array.from(current.grid.querySelectorAll("img")).map(image=>image.decode().catch(()=>undefined)));
      const gap=16;
      let required=gap*Math.max(0,groups.length-1), weight=0;
      for (const group of groups) {
        const cards=Array.from(group.grid.children);
        group.rows=Math.ceil(cards.length/group.columns);
        group.grid.style.setProperty("--rows",group.rows);
        // Fix row widths before measuring natural copy; sparse rows fill their section.
        group.grid.style.gridTemplateColumns="repeat(6,minmax(0,1fr))";
        let rowMinimum=0;
        for(let i=0;i<cards.length;i+=group.columns) {
          const row=cards.slice(i,i+group.columns);
          for(const card of row) {
            card.style.gridColumn="span "+(6/row.length);
            card.querySelector(".card-heading").style.minHeight="0";
          }
          const minimum=Math.max(...row.map(card=>{
            const body=card.querySelector(".card-body");
            const head=card.querySelector(".card-heading").getBoundingClientRect().height;
            const copy=card.querySelector(".copy").scrollHeight;
            const bodyGap=parseFloat(getComputedStyle(body).rowGap)||0;
            return head+(group.source.dataset.layout==="rows"?Math.max(135,copy):copy+76+bodyGap)+12;
          }));
          rowMinimum=Math.max(rowMinimum,minimum);
        }
        group.heading=group.section.querySelector(".module-heading").getBoundingClientRect().height+parseFloat(getComputedStyle(group.section.querySelector(".module-heading")).marginBottom);
        group.minimum=rowMinimum*group.rows+19*Math.max(0,group.rows-1);
        required+=group.heading+group.minimum;weight+=group.rows;
      }
      const extra=current.grid.clientHeight-required;
      if (extra < -1) {discard(current);return false;}
      for (const group of groups) {
        group.grid.style.height=(group.minimum+Math.max(0,extra)*group.rows/weight)+"px";
        if (!compose({sheet:group.section,grid:group.grid}) || overflow(group.grid)) {
          discard(current);return false;
        }
      }
      if(overflow(current.grid)){discard(current);return false;}
      for(const group of groups) {
        const title=group.source.dataset.title;
        if(title && !sections.has(title))sections.set(title,current.sheet);
      }
      return true;
    }
    if(single) return attempt(entries);
    let offset=0;
    while(offset<entries.length) {
      let placed=false;
      for(let count=Math.min(capacity,entries.length-offset);count>=1;count--) {
        if(await attempt(entries.slice(offset,offset+count))) {offset+=count;placed=true;break;}
      }
      if(!placed) {
        const entry=entries[offset++];
        fullProduct(entry.card,{dataset:{...plan.dataset,title:entry.module.dataset.title,forceBand:"true"}});
      }
    }
  }

  ${comparisonPaginationScript}
  const plans = document.querySelectorAll("template.planned");
  if(document.body.dataset.comparison === "true") await comparisonPages(plans);
  else for (const plan of plans) {
    if (plan.dataset.kind === "divider") {
      const sheet = plan.content.firstElementChild.cloneNode(true);
      identify(sheet, plan); root.appendChild(sheet); continue;
    }
    if (plan.content.querySelector(".product-module")) {
      await modularPage(plan); continue;
    }
    const products = Array.from(plan.content.children);
    const capacity = plan.dataset.layout === "spotlight" ? 1 : Math.min(Number(plan.dataset.density), products.length);
    let offset=0;
    while (offset<products.length) {
      let accepted=false;
      const remaining=products.length-offset;
      const target=Math.ceil(remaining/Math.ceil(remaining/capacity));
      for (let count=target;count>=1;count--) {
        const layout=count===1 ? "spotlight" : adaptive && plan.dataset.manual!=="true" && (count===3 || count===2) && document.body.dataset.orientation==="portrait" ? "rows" : plan.dataset.layout;
        const current=newSheet(plan,count,layout);
        for (const original of products.slice(offset,offset+count)) current.grid.appendChild(original.cloneNode(true));
        await Promise.all(Array.from(current.grid.querySelectorAll("img")).map(image=>image.decode().catch(()=>undefined)));
        const fits=adaptive ? compose(current) : Array.from(current.grid.children).every(fit);
        if (fits) {offset+=count;accepted=true;break;}
        discard(current);
      }
      if (!accepted) {fullProduct(products[offset],plan);offset++;}
    }
  }
  const back = document.getElementById("back-template");
  if (back) {const sheet=back.content.firstElementChild.cloneNode(true);sheet.dataset.kind="back";sheet.dataset.title=document.documentElement.lang==="en"?"Back cover":"Arka kapak";root.appendChild(sheet);}
  if (document.body.dataset.toc === "true" && sections.size > 1) {
    const reference = root.querySelector(".sheet:not(.cover)");
    const tocTemplate = document.getElementById("toc-template");
    let toc = null;
    for (const [title, target] of sections) {
      if (!toc) {toc=tocTemplate.content.firstElementChild.cloneNode(true);toc.dataset.kind="toc";toc.dataset.title=document.documentElement.lang==="en"?"Contents":"İçindekiler";root.insertBefore(toc,reference);}
      const row=document.createElement("a");row.className="toc-row";row.href="#"+target.dataset.anchor;
      for (const key of ["--accent", "--accent-ink", "--accent-soft", "--on-accent"]) row.style.setProperty(key,getComputedStyle(target).getPropertyValue(key));
      const label=document.createElement("span");label.textContent=title;
      const number=document.createElement("b");number.dataset.target=target.dataset.anchor;
      row.append(label,number);toc.querySelector(".toc-list").appendChild(row);
      const bottom=row.getBoundingClientRect().bottom;
      const safeBottom=toc.querySelector("footer").getBoundingClientRect().top-25;
      if(bottom>safeBottom) {
        row.remove();toc=tocTemplate.content.firstElementChild.cloneNode(true);toc.dataset.kind="toc";toc.dataset.title=document.documentElement.lang==="en"?"Contents":"İçindekiler";root.insertBefore(toc,reference);toc.querySelector(".toc-list").appendChild(row);
      }
    }
  }
  const sheets=Array.from(root.querySelectorAll(".sheet"));
  sheets.forEach((sheet,index)=>{
    sheet.dataset.page=String(index+1);
    const number=sheet.querySelector(".number");
    if(number)number.textContent=String(index+1).padStart(2,"0")+" / "+sheets.length;
    if(sheet.classList.contains("cover")) {
      const title=sheet.querySelector(".cover-title").getBoundingClientRect();
      const bounds=sheet.getBoundingClientRect();
      if(title.right>bounds.right || title.bottom>sheet.querySelector("footer").getBoundingClientRect().top)faults.push(sheet.dataset.title || "Cover");
    } else if(overflow(sheet))faults.push(sheet.dataset.title || "Page");
  });
  for (const number of root.querySelectorAll("[data-target]")) number.textContent=document.getElementById(number.dataset.target)?.closest(".sheet")?.dataset.page || "";
  document.body.dataset.pages=String(sheets.length);
  document.body.dataset.overflow=[...new Set(faults)].join(" | ");
  document.body.dataset.ready="true";
}
paginateCatalog().catch(error=>{
  document.body.dataset.failed="true";
  document.body.dataset.failure=String(error.message || error);
});
`;

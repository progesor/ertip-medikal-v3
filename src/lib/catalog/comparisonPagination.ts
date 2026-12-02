// Runs inside the PDF document. All five colours of a layout use the same
// adaptation level and text limits; saved products/templates are never changed.
export const comparisonPaginationScript = String.raw`
  async function comparisonPages(plans) {
    const groups = new Map(), identities = new Map();
    const en = document.documentElement.lang === "en";
    for (const plan of plans) {
      const key = plan.dataset.plan.replace(/-[^-]+$/, "");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(plan);
    }
    function shorten(node, limit) {
      const text = node.textContent.trim();
      const chars = Array.from(text);
      if (chars.length <= limit) return false;
      let prefix = chars.slice(0, limit - 1).join("");
      const space = prefix.lastIndexOf(" ");
      if (space > prefix.length * .7) prefix = prefix.slice(0, space);
      node.textContent = prefix.trimEnd() + "…";
      return true;
    }
    function prepare(original, level) {
      const plan = original.cloneNode(true);
      plan.dataset.fit = String(level);
      for (const card of plan.content.querySelectorAll(".card")) {
        const description = Array.from(card.querySelectorAll(".description"));
        const specs = Array.from(card.querySelectorAll(".spec"));
        if (level >= 2) {
          description.slice(1).forEach(node => node.remove());
          description.forEach(node => shorten(node, 180));
          specs.slice(Number(plan.dataset.density) >= 6 ? 1 : 3).forEach(node => node.remove());
          specs.forEach(node => {shorten(node.querySelector("strong"),48);shorten(node.querySelector("span"),120);});
        }
        if (level >= 3) {
          description.forEach(node => node.remove());
          specs.slice(1).forEach(node => node.remove());
          specs.forEach(node => {shorten(node.querySelector("strong"),35);shorten(node.querySelector("span"),70);});
        }
        if (level >= 4) specs.forEach(node => node.remove());
        if (level >= 5) {
          const title = card.querySelector("h2"), code = card.querySelector(".code strong");
          const identity = {title:title.textContent,sku:code?.textContent || "",label:card.querySelector(".code span")?.textContent || "SKU"};
          const shortTitle = shorten(title, 100), shortCode = code ? shorten(code, 80) : false;
          if (shortTitle || shortCode) identities.set(card.dataset.product, identity);
        }
      }
      return plan;
    }
    async function attempt(plan) {
      if (plan.content.querySelector(".product-module")) return modularPage(plan, true);
      const cards = Array.from(plan.content.children);
      const current = newSheet(plan, cards.length, plan.dataset.layout);
      for (const card of cards) current.grid.appendChild(card.cloneNode(true));
      await Promise.all(Array.from(current.grid.querySelectorAll("img")).map(image=>image.decode().catch(()=>undefined)));
      if (compose(current) && !overflow(current.grid)) return true;
      discard(current); return false;
    }
    for (const originals of groups.values()) {
      let fitted = false;
      for (let level=0;level<=5;level++) {
        const start = new Set(root.children);
        let success = true;
        for (const original of originals) {
          if (!await attempt(prepare(original, level))) {success=false;break;}
        }
        if (success) {fitted=true;break;}
        for (const sheet of Array.from(root.children)) if (!start.has(sheet)) discard({sheet});
      }
      if (!fitted) throw Error("Comparison layout could not be measured");
    }
    // Extremely long names/codes are abbreviated only in the sample. Preserve
    // their full identity in a flowing appendix, including multi-page entries.
    if (identities.size) {
      let current;
      function newAppendix() {
        current = newSheet({dataset:{plan:"comparison-identities",title:en?"Full product names and codes":"Tam ürün adları ve kodları",kind:"notes",colorStyle:"classic",accent:root.firstElementChild.style.getPropertyValue("--accent"),imageScale:"100"}},1,"grid");
        current.sheet.classList.add("comparison-notes");
        current.grid.className="identity-list";
        current.grid.removeAttribute("style");
      }
      newAppendix();
      for (const entry of identities.values()) {
        const complete=document.createElement("article");complete.className="identity-entry";
        const title=document.createElement("h2");title.textContent=entry.title;
        const sku=document.createElement("p");sku.textContent=entry.label+": "+entry.sku;
        complete.append(title,sku);current.grid.appendChild(complete);
        if(!overflow(current.grid))continue;
        complete.remove();
        if(current.grid.children.length)newAppendix();
        current.grid.appendChild(complete);
        if(!overflow(current.grid))continue;
        complete.remove();
        for (const [tag,text] of [["h2",entry.title],["p",entry.label+": "+entry.sku]]) {
          let remaining=Array.from(text);
          while(remaining.length) {
            const block=document.createElement(tag); current.grid.appendChild(block);
            block.textContent=remaining.join("");
            if(!overflow(current.grid)){remaining=[];continue;}
            let low=0,high=remaining.length;
            while(low<high) {
              const mid=Math.ceil((low+high)/2);block.textContent=remaining.slice(0,mid).join("");
              if(overflow(current.grid))high=mid-1;else low=mid;
            }
            if(low===0){block.remove();newAppendix();continue;}
            block.textContent=remaining.slice(0,low).join("");remaining=remaining.slice(low);
            newAppendix();
          }
        }
      }
    }
  }
`;

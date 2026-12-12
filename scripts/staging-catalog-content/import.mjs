import { createLocalReq, getPayload, initTransaction, commitTransaction, killTransaction } from "payload";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";


// Verified visually on the staging gallery. Never change the scans or a
// language already entered by an editor.
const languages=new Map([
  ...["tse.jpg","tobb.jpg","ticari_chaz_satiz_merkezi.jpg","sanayi_sicil.jpg",
    "marka_tescil.jpg","faydali_model.jpg"].map(name=>[name,"tr"]),
  ...["usa_trademark.jpg","pakistan_trademark.jpg","iso_13485.png","incuram_distributor.jpg",
    "incuram_ce.jpg","free_sale.jpg","chiller_ce.jpg"].map(name=>[name,"en"]),
]);
export async function run(p){
  const marker=path.join(p.collections.media.config.upload.staticDir,".cert-languages-20261212-v2");
  if(existsSync(marker))return;
  const base={locale:"tr",fallbackLocale:false,depth:0,overrideAccess:true,collection:"pages"};
  const files=(await p.find({collection:"media",depth:0,overrideAccess:true,pagination:false,
    where:{filename:{in:[...languages.keys()]}},select:{filename:true}})).docs;
  const codes=new Map(files.map(f=>[f.id,languages.get(f.filename)]));
  const page=(await p.find({...base,limit:1,where:{slug:{equals:"certificates"},_status:{equals:"published"}}})).docs[0];
  assert.ok(page);
  const req=await createLocalReq({locale:"tr"},p);
  assert.ok(await initTransaction(req));
  try{
    const latest=await p.findByID({...base,id:page.id,req,draft:true});
    assert.equal(latest._status,"published","Skip drafts");
    for(const locale of ["tr","en"]){
      req.locale=locale;
      const args={...base,locale,id:page.id,req};
      const doc=await p.findByID(args);
      const block=doc.layout.find(b=>b.blockType==="certificateGrid");
      const rows=block.certificates;
      const ids=rows.map(r=>[r.id,r.image,r.document]);
      let count=0;
      for(const row of rows){
        if(!row.documentLanguage&&codes.has(row.image)){
          row.documentLanguage=codes.get(row.image);
          count++;
        }
      }
      if(count){
        const saved=await p.update({...args,draft:false,data:{layout:doc.layout,_status:"published"}});
        const after=saved.layout.find(b=>b.blockType==="certificateGrid").certificates;
        assert.deepEqual(ids,after.map(r=>[r.id,r.image,r.document]));
        assert.deepEqual(rows.map(r=>r.documentLanguage),after.map(r=>r.documentLanguage));
      }
      console.info("Reviewed certificate languages",locale,count,rows.filter(r=>r.documentLanguage).length);
    }
    await commitTransaction(req);
  }catch(e){await killTransaction(req);throw e}
  writeFileSync(marker,"complete",{flag:"wx"});
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await run(payload);
  } finally {
    await payload.destroy();
  }
}

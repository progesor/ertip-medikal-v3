import { createLocalReq, getPayload, initTransaction, commitTransaction, killTransaction } from "payload";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
import { loadImageOptimizationSettings, optimizeMediaDocument } from "../../src/lib/imageOptimization/server.ts";
const gallery = JSON.parse(readFileSync("src/lib/catalog/showroom.json","utf8"));
const crown = "ertip-crown-fue-micromotor-for-long-hair";
const shared = [
  "sh20n-handpiece-for-champion-and-escort-fue-micromotors",
  "h37l1-handpiece-for-champion-and-escort-fue-micromotors",
  "m33s-handpiece-motor-cable-for-champion-and-escort-fue-micromotors",
];
export const pairs = {
  [crown]: ["handpiece-motor-cable-for-the-ertip-crown-fue-micromotor"],
  "ertip-fue-micromotor": [
    "mh24-standard-handpiece-for-the-ertip-fue-micromotor",
    "mh24-e-handpiece-motor-cable-for-the-ertip-fue-micromotor"
  ],
  "rechargeable-fue-micromotor-with-digital-speed-display": [
    "sh300-handpiece-for-the-rechargeable-fue-micromotor",
    "mh20e-handpiece-motor-cable-for-the-rechargeable-fue-micromotor"
  ],
  "champion-fue-micromotor": shared,
  "escort-iii-fue-micromotor": shared,
};
const manual = ["smooth-edged-manual-fue-punch", "star-tipped-manual-fue-punch", "v-tipped-manual-beard-fue-punch"];
const attachments = [...new Set(Object.values(pairs).flat())];
const opts = {
  depth: 0,
  locale: "tr",
  fallbackLocale: false,
  overrideAccess: true,
};
const products = { ...opts, collection: "products" };
const media = { ...opts, collection: "media" };

async function verify(payload, doc, input) {
  const file = path.join(payload.collections.media.config.upload.staticDir, doc.filename);
  const pixels = src => sharp(src).ensureAlpha().raw().toBuffer();
  assert.ok((await pixels(input)).equals(await pixels(file)), doc.filename);
}

async function register(payload, source, filename, tr, en) {
  const old = (
    await payload.find({
      ...media,
      where: { filename: { equals: filename } },
      limit: 1,
    })
  ).docs[0];
  const data = readFileSync(source);
  if (old) {
    assert.equal(old.alt, tr.alt);
    await verify(payload, old, data);
    const localized = await payload.findByID({
      ...media,
      id: old.id,
      locale: "en",
    });
    if (localized.alt) {
      assert.equal(localized.alt, en.alt);
      return old.id;
    }
  }
  const mimetype = filename.endsWith(".mp4")
    ? "video/mp4"
    : filename.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
  const doc =
    old ||
    (await payload.create({
      ...media,
      data: tr,
      file: { name: filename, mimetype, size: data.length, data },
      overwriteExistingFiles: false,
    }));
  // A rolled-back deployment may have left an unregistered file. Payload
  // will reserve a unique name and we still verify the stored image below.
  await verify(payload, doc, data);
  await payload.update({ ...media, id: doc.id, locale: "en", data: en });
  return doc.id;
}

const bySlug = async (p,slug,collection="products") => (await p.find({...opts, collection, limit:1,
  where:{slug:{equals:slug}, _status:{equals:"published"}}})).docs[0];
async function save(p, collection, item, updates) {
  if (!updates.length) return;
  const base = {...opts,collection,id:item.id};
  const req = await createLocalReq({locale:"tr"},p);
  assert.ok(await initTransaction(req));
  try {
    const check = await p.findByID({...base,req,draft:true});
    const active = await p.findByID({...base,req,draft:false});
    assert.equal(check._status,"published","Draft exists");
    assert.equal(active.updatedAt,item.updatedAt,"Record changed");
    for (const [locale,data] of updates) {
      req.locale=locale;
      const saved=await p.update({...base,req,locale,draft:false,data:{...data,_status:"published"}});
      if(data.layout) {
        assert.deepEqual(saved.layout.map(b=>[b.id,b.blockType]),data.layout.map(b=>[b.id,b.blockType]));
        assert.equal(saved.layout[0].backgroundImage,null);
      } else {
        assert.equal(saved.mainImage,item.mainImage);
        const codes=o=>o.variants?.map(v=>[v.id,v.sku,v.combinationKey]);
        assert.deepEqual(codes(saved),codes(item));
        if(data.accessories) assert.deepEqual(saved.accessories,data.accessories);
        if(data.visualGuides) assert.deepEqual(saved.visualGuides.map(g=>[g.image,g.enabled]),data.visualGuides.map(g=>[g.image,g.enabled]));
      }
    }
    await commitTransaction(req);
  } catch(e) {
    await killTransaction(req);
    throw e;
  }
}
async function about(p) {
  const page = await bySlug(p,"about-us","pages");
  assert.ok(page);
  const photo=(await p.find({...media,where:{filename:{equals:"ertip-home-about.webp"}},limit:1})).docs[0];
  assert.ok(photo,"Missing about image");
  const rows=(await p.find({...opts,collection:"categories",pagination:false,
    where:{slug:{in:Object.keys(gallery.categories)}}})).docs;
  const ids=[4,5,15,35,7,8,22,11,29,30,28,27].filter(id=>rows.some(c=>c.id===id));
  for(const slug of Object.keys(gallery.categories)){
    const cat=rows.find(c=>c.slug===slug);
    if(cat&&!ids.includes(cat.id))ids.push(cat.id);
  }
  assert.ok(ids.length);
  const updates=[];
  for(const locale of ["tr","en"]) {
    const doc=await p.findByID({...opts,collection:"pages",id:page.id,locale});
    assert.equal(doc.layout?.[0]?.blockType,"hero");
    const mediaIdx=doc.layout.findIndex(b=>b.blockType==="mediaText");
    const categoryIdx=doc.layout.findIndex(b=>b.blockType==="productCategoryShowcase");
    const headings=locale==="tr" ? {
      eyebrow:"ÜRÜN VE ÇÖZÜMLERİMİZ",title:"Kliniğiniz için ürün ve ekipmanlar",
      subtitle:"El aletlerinden cihazlara ve klinik ekipmanlarına, ihtiyacınız olan ürün grubunu keşfedin."
    } : {
      eyebrow:"OUR PRODUCTS AND SOLUTIONS",title:"Products and equipment for your clinic",
      subtitle:"Explore instruments, devices and clinical equipment by category."
    };
    const layout=doc.layout.map((block,i)=>{
      if(!i)return {...block,backgroundImage:null,mobileBackgroundImage:null,theme:"dark",contentAlignment:"left",contentWidth:"standard",height:"standard"};
      if(i===mediaIdx && block.layoutMode!=="disclosure")return {...block,imageRatio:"auto",image:photo.id};
      if(i===categoryIdx && !block.tiles?.length)return {...block,...headings,
        layoutMode:"compact",columns:"3",cardStyle:"card",imageRatio:"3:2",alignment:"left",
        showDescription:false,showProductCount:false,categories:ids,selectionMode:"manual"};
      return block;
    });
    if(JSON.stringify(doc.layout)!==JSON.stringify(layout))updates.push([locale,{layout}]);
    console.info("About layout",locale,layout.map(b=>b.blockType).join(","),ids.length);
  }
  await save(p,"pages",page,updates);
}
async function apply(p,slug,add){
  const item=await bySlug(p,slug);
  assert.ok(item,"Missing published product");
  const english=await p.findByID({...products,id:item.id,locale:"en"});
  const tr={},en={};
  if(manual.includes(slug)) {
    for(const [doc,changes,title] of [[item,tr,"0,9 mm manuel Punch uçlarını karşılaştırın"],[english,en,"Compare 0.9 mm manual punch tips"]]) {
      if(doc.visualGuides?.some(row=>row.enabled!==false && row.title===title))
        changes.visualGuides=doc.visualGuides.map(g=>g.title===title?{...g,enabled:false}:g);
    }
  }
  if(attachments.includes(slug)&&!item.catalogImage){
    const file=gallery.products[slug][0];
    tr.catalogImage=await add(path.resolve("public/showroom",file),"ertip-accessory-"+file,item.title,english.title||item.title);
  }
  if(slug===crown&&!item.visualGuides?.length&&!english.visualGuides?.length){
    for(const [locale,changes] of [["tr",tr],["en",en]]){
      const panel=async suffix=>{
        const file="crown-panel-"+locale+suffix+".webp";
        return add(path.join(dir,file),"ertip-"+file,
          "Crown FUE 710-002 ön paneli. Solda mod ve sıfırlama tuşları, ortada ekran, sağda açı, süre ve hız ayarları.",
          "Crown FUE 710-002 front panel. Mode and reset on the left, LCD in the middle, angle, time and speed controls on the right.");
      };
      changes.visualGuides=[{enabled:true,
        title:locale==="tr"?"Crown FUE kontrol paneli":"Crown FUE control panel",
        description:locale==="tr"?"710-002 modelinin fiziksel tuşları, ekranı ve hız ayar düğmesi. Şema ölçekli değildir.":
          "Display, physical buttons and speed dial on model 710-002. Diagram not to scale.",
        image:await panel(""),mobileImage:await panel("-mobile")}];
    }
  }
  if(pairs[slug]&&!item.accessories?.length&&!item.showAccessories){
    const related=await Promise.all(pairs[slug].map(s=>bySlug(p,s)));
    tr.accessories=related.filter(Boolean).map(o=>o.id);
    tr.showAccessories=tr.accessories.length>0;
  }
  await save(p,"products",item,[["tr",tr],["en",en]].filter(([,data])=>Object.keys(data).length));
  console.info("Product presentation",slug,tr.accessories?.length??0,tr.visualGuides?.[0]?.enabled??"-");
}
export async function run(p){
  const upload=p.collections.media.config.upload;
  const marker=path.join(upload.staticDir,".product-tools-20261212-v1");
  if(existsSync(marker))return;
  const original=upload.formatOptions;
  upload.formatOptions={format:"webp",options:{lossless:true,effort:1}};
  let errors=0;
  const {settings,currentFingerprint}=await loadImageOptimizationSettings(p);
  async function add(file,name,tr,en){
    const id=await register(p,file,name,{alt:tr},{alt:en});
    if(settings.enabled&&settings.status!=="running"){
      const doc=await p.findByID({...media,id});
      const result=await optimizeMediaDocument({media:doc,settings,fingerprint:currentFingerprint,force:false});
      if(result.error)console.warn("Profile skipped",doc.id,result.error);
    }
    return id;
  }
  try{
    for(const slug of [...manual,...attachments,...Object.keys(pairs),"about-us"]){
      try {
        if(slug==="about-us")await about(p);
        else await apply(p,slug,add);
      } catch(e) {
        errors++;
        console.error("Presentation skipped",slug,e.name,e.message.slice(0,130),e.data?.errors?.[0]?.message);
      }
    }
  }finally{upload.formatOptions=original}
  if(errors)throw Error("Presentation errors: "+errors);
  writeFileSync(marker,"complete",{flag:"wx"});
  console.info("Product tools complete");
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

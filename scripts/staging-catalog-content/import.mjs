import { createLocalReq, getPayload, initTransaction, commitTransaction, killTransaction } from "payload";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import path from "node:path";

import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";


import { loadImageOptimizationSettings, optimizeMediaDocument } from "../../src/lib/imageOptimization/server.ts";
const gallery = JSON.parse(readFileSync("src/lib/catalog/showroom.json","utf8"));
export const featuredGroups = [
  { slug: "punches", tr: "Punchlar", en: "Punches",
    detail: { tr: "Düz, yıldız ve oluklu uçlar", en: "Smooth, serrated and slotted tips" } },
  { slug: "fue-micromotors", tr: "Mikromotorlar", en: "Micromotors",
    detail: { tr: "FUE cihazları ve aksesuarları", en: "FUE systems and accessories" } },
  { slug: "forceps", tr: "Pensetler", en: "Forceps",
    detail: { tr: "Greft alımı, ayırma ve ekim", en: "Extraction, sorting and implantation" } },
  { slug: "sapphire-blades-and-holders", tr: "Safir bıçaklar", en: "Sapphire blades",
    detail: { tr: "Kanal bıçakları ve tutucular", en: "Blades and holders" } },
  { slug: "dhi-choi-implanters", tr: "DHI kalemleri", en: "DHI implanters",
    detail: { tr: "İmplanter ve yedek iğneler", en: "Implanters and replacement needles" } },
  { slug: "medical-chairs-and-tables", tr: "Koltuk ve sehpalar", en: "Chairs and tables",
    detail: { tr: "Medikal koltuk, tabure ve sehpa", en: "Treatment chairs, stools and stands" } },
];

const publicContent = {
  tr: {
    contact: {
      phone: "+90 (507) 331 15 75",
      email: "info@ertip.com.tr",
      address: "Halide Edip Adıvar Mah. Akar Sok. No:38 Kat:3 Daire:8 Bomonti - Şişli / İstanbul"
    },
    office: {
      phone: "0 (507) 331 15 75",
      workingHours: "08:30 - 19:30",
      additionalPhones: []
    }
  },
  en: {
    contact: {
      phone: "+90 507 765 60 95",
      email: "info@ertipmedical.com",
      address: "Halide Edip Adıvar Mah., Akar Sok. No. 38, Floor 3, Apt. 8, Bomonti, Şişli, Istanbul"
    },
    office: {
      phone: "+90 507 765 60 95",
      workingHours: "08:30 – 19:30 (GMT+3)",
      additionalPhones: [
        {
          phone: "+90 552 520 86 10"
        }
      ]
    }
  }
};

const opts = {
  depth: 0,
  locale: "tr",
  fallbackLocale: false,
  overrideAccess: true,
};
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


const copy={
  "punches":["FUE punch çeşitleri","FUE punches","Motorlu ve manuel punch modellerini uç şekli, çap ve uzunluk seçenekleriyle inceleyin.","Browse motorized and manual punches by tip design, diameter and length."],
  "fue-micromotors":["FUE mikromotorlar ve aksesuarlar","FUE micromotors and accessories","Crown ve Ertıp FUE modellerini inceleyin. Uyumlu piyasemen ve kabloları ürün sayfalarında bulabilirsiniz.","Explore Crown and Ertip FUE models. Find compatible handpieces and cables on each product page."],
  "forceps":["Saç ekim pensetleri","Hair transplant forceps","Greft alımı, ayırma ve ekim için farklı uç ve gövde tasarımlarını keşfedin.","Explore tip and handle designs for graft extraction, sorting and placement."],
  "sapphire-blades-and-holders":["Safir bıçaklar ve tutucular","Sapphire blades and holders","Safir bıçakların ölçülerini ve tutucu modellerini ürün sayfalarında inceleyin.","Check blade sizes and explore the available holder designs."],
  "dhi-choi-implanters":["DHI implanter kalemleri","DHI implanters","İmplanter kalemleri ve yedek iğneleri model ve ölçü seçenekleriyle inceleyin.","Explore implanter models, replacement needles and available sizes."],
  "medical-chairs-and-tables":["Medikal koltuklar ve sehpalar","Medical chairs and tables","Koltuk, tabure ve sehpa modellerini keşfedin. Döşeme seçeneklerini ürün sayfasında inceleyin.","Explore chairs, stools and tables. View upholstery choices on the product pages."],
  "blades-holders-and-surgical-hand-instruments":[null,null,"Bıçak, tutucu ve el aletlerinin model ve ölçü seçeneklerini inceleyin.","Explore available models and sizes of blades, holders and instruments."],
  "magnification-and-lighting":[null,null,"Büyüteç ve aydınlatma seçeneklerinin teknik özelliklerini inceleyin.","Review specifications for magnification and lighting equipment."],
  "sterilization-and-laboratory-equipment":[null,null,"Sterilizasyon ve laboratuvar ekipmanlarının teknik özelliklerini inceleyin.","Review specifications for sterilization and laboratory equipment."],
  "sterilization-containers-and-trays":[null,null,"Konteyner ve tepsi modellerini farklı boyutlarıyla inceleyin.","Explore available sizes for containers and trays."],
  "graft-cooling-systems-and-petri-dishes":[null,null,"Greft soğutma sistemlerini ve petri kaplarını inceleyin.","Explore graft cooling systems and Petri dishes."],
  "other-hair-transplant-supplies":[null,null,"Saç ekiminde kullanılan yardımcı ürünleri ve malzemeleri inceleyin.","Explore additional equipment and supplies for hair transplant clinics."],
};
async function transaction(p,fn) {
  const req=await createLocalReq({locale:"tr"},p);
  assert.ok(await initTransaction(req));
  try {await fn(req);await commitTransaction(req);}
  catch(e){await killTransaction(req);throw e;}
}
async function prepareCategory(p,slug,file,profiles){
  const base={...opts,collection:"categories"};
  const item=(await p.find({...base,where:{slug:{equals:slug}},limit:1})).docs[0];
  assert.ok(item,slug);
  if(item.menuOrder||item.catalogHeading||item.menuLabel)return;
  const en=await p.findByID({...base,id:item.id,locale:"en"});
  const group=featuredGroups.find(g=>g.slug===slug);
  const existing=(await p.find({...media,limit:1,where:{filename:{equals:"ertip-home-"+file}}})).docs[0];
  const image=existing?.id||await register(p,path.join("public/showroom",file),"ertip-category-"+file,
    {alt:group?.tr||item.title},{alt:group?.en||en.title||item.title});
  if(profiles.settings.enabled&&profiles.settings.status!=="running"){
    const doc=existing||await p.findByID({...media,id:image});
    const result=await optimizeMediaDocument({media:doc,settings:profiles.settings,fingerprint:profiles.currentFingerprint,force:false});
    if(result.error)console.warn("Category profile skipped",doc.id);
  }
  await transaction(p,async req=>{
    const latest=await p.findByID({...base,id:item.id,req});
    assert.equal(latest.updatedAt,item.updatedAt);
    for(const locale of ["tr","en"]){
      const doc=locale==="tr"?item:en;
      const i=Number(locale==="en");
      const data={};
      if(locale==="tr"){
        data.image=image;
        if(group)data.menuOrder=(featuredGroups.indexOf(group)+1)*10;
      }
      if(group){
        data.menuLabel=group[locale];
        data.menuCaption=group.detail[locale];
      }
      if(copy[slug]?.[i])data.catalogHeading=copy[slug][i];
      if(!doc.description?.trim()&&copy[slug]?.[i+2])data.description=copy[slug][i+2];
      if(!Object.keys(data).length)continue;
      req.locale=locale;
      const saved=await p.update({...base,id:item.id,locale,data,req});
      assert.equal(saved.slug,doc.slug);
      assert.equal(saved.image,image);
      if(group)assert.equal(saved.menuLabel,group[locale]);
    }
  });
  console.info("Category saved",slug);
}
function assignDocument(row,filename,locale){
  if(row.documentGroup||!filename)return row;
  const file=filename.toLowerCase();
  const group=/incuram_distributor/.test(file)?"distribution":/^(iso_|tse\.)/.test(file)?"quality":
    /trademark|tescil|tobb|sicil|satiz|faydali_model/.test(file)?"company":"products";
  const punch=/^ce_(tr|en)\.jpg$/.test(file)&&/punch/i.test(row.name);
  const language=punch?(file==="ce_en.jpg"?"tr":"en"):/^(iso_\d+|mikromotor_uygunluk)_(tr|en)\.jpg$/.exec(file)?.[2];
  const name=punch?(locale==="en"?"ERTIP FUE Punch CE Certificate":"ERTIP FUE Punch CE Belgesi"):
    language?row.name.replace(/\s*[-–(]?\s*(Türkçe|İngilizce|English|Turkish)\)?$/iu,""):row.name;
  return {...row,documentGroup:group,documentLanguage:row.documentLanguage||language||null,name};
}

async function preparePage(p,slug) {
  const base={...opts,collection:"pages"};
  const page=(await p.find({...base,where:{slug:{equals:slug},_status:{equals:"published"}},limit:1})).docs[0];
  assert.ok(page);
  const changes=[];
  for(const locale of ["tr","en"]) {
    const params={...base,locale,id:page.id};
    const doc=await p.findByID(params);
    assert.equal(doc.slug,slug);
    const layout=structuredClone(doc.layout);
    if(slug==="certificates"){
      const block=layout.find(b=>b.blockType==="certificateGrid");
      assert.ok(block?.certificates?.length);
      const files=(await p.find({...media,pagination:false,where:{id:{in:block.certificates.map(row=>row.image).filter(Boolean)}}})).docs;
      const names=new Map(files.map(f=>[f.id,f.filename]));
      block.certificates=block.certificates.map(row=>assignDocument(row,names.get(row.image),locale));
      assert.ok(block.certificates.some(c=>c.documentGroup==="quality"));
      console.info("Document groups",locale,block.certificates.length,block.certificates.filter(row=>row.documentLanguage).length);
    }else{
      const contact=layout.find(b=>b.blockType==="contactForm");
      const locations=layout.find(b=>b.blockType==="location")?.locations;
      assert.ok(contact && locations?.length);
      const office=locations.find(l=>l.title?.includes("Şişli"))??(locations.length===1?locations[0]:undefined);
      assert.ok(office);
      Object.assign(office,publicContent[locale].contact,publicContent[locale].office);
      // Follow the shared site contact unless an editor later sets a local override.
      contact.quickContact={...contact.quickContact,phone:null,email:null};
      if(contact.quickContact.descriptionText?.startsWith("Tüm teknik servis talepleri"))contact.quickContact.descriptionText=null;
    }
    changes.push({locale,layout});
  }
  await transaction(p,async req=>{
    const latest=await p.findByID({...base,req,id:page.id,draft:true});
    const current=await p.findByID({...base,req,id:page.id});
    assert.equal(latest._status,"published","Skip drafts");
    assert.equal(current.updatedAt,page.updatedAt);
    for(const {locale,layout} of changes) {
      req.locale=locale;
      const updated=await p.update({...base,locale,id:page.id,req,draft:false,data:{layout,_status:"published"}});
      assert.deepEqual(updated.layout.map(b=>[b.id,b.blockType]),layout.map(b=>[b.id,b.blockType]));
      if(slug==="certificates"){
        const docs=items=>items.find(b=>b.blockType==="certificateGrid").certificates.map(row=>[row.id,row.image,row.document,row.documentGroup]);
        assert.deepEqual(docs(updated.layout),docs(layout));
      }
    }
  });
  console.info("Public modules saved",slug);
}
async function settings(p){
  await transaction(p,async req=>{
    const base={...opts,slug:"site-settings",req};
    for(const locale of ["tr","en"]){
      req.locale=locale;
      const before=await p.findGlobal({...base,locale});
      const contact=publicContent[locale].contact;
      const data={contact};
      if(before.floatingAction?.type==="whatsapp")data.floatingAction={...before.floatingAction,phoneNumber:contact.phone};
      const saved=await p.updateGlobal({...base,locale,data});
      assert.equal(saved.contact.phone,contact.phone);
      assert.equal(saved.contact.email,contact.email);
      assert.equal(saved.general?.companyName,before.general?.companyName);
      assert.equal(saved.footer?.columns?.length,before.footer?.columns?.length);
    }
  });
  console.info("Public contact settings saved");
}
export async function run(p){
  const upload=p.collections.media.config.upload;
  const dir=upload.staticDir;
  const marker=path.join(dir,".catalog-pages-20261212-complete");
  if(existsSync(marker))return;
  const original=upload.formatOptions;
  upload.formatOptions={format:"webp",options:{lossless:true,effort:1}};
  const profiles=await loadImageOptimizationSettings(p);
  let errors=0;
  async function check(name,fn){
    const stamp=path.join(dir,".catalog-pages-20261212-"+name);
    if(existsSync(stamp))return true;
    try{await fn();writeFileSync(stamp,"complete",{flag:"wx"});return true;}
    catch(e){
      errors++;
      console.error("Public content skipped",name,e.name,e.message.slice(0,150),e.data?.errors?.[0]?.message);
      return false;
    }
  }
  try{
    if(await check("shared",()=>settings(p)))await check("contact",()=>preparePage(p,"contact"));
    await check("certificates",()=>preparePage(p,"certificates"));
    for(const [slug,file] of Object.entries(gallery.categories)){
      await check(slug,()=>prepareCategory(p,slug,file,profiles));
    }
  }finally{upload.formatOptions=original}
  if(errors)throw Error("Public content errors: "+errors);
  writeFileSync(marker,"complete",{flag:"wx"});
  console.info("Catalog pages complete");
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

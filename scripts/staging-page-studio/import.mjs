import assert from "node:assert/strict";
import path from "node:path";
import { readFileSync } from "node:fs";
import { getPayload } from "payload";
import { serverEnv } from "../../src/lib/config/env.ts";

const placements = [
  {
    slug: "ertip-crown-fue-micromotor-for-long-hair", x: 16, y: 36,
    tr: { title: "Crown FUE mikromotor", description: "Uzun saç FUE uygulamaları için sürekli dönüş ve osilasyon modlarını bir arada sunar.", feature: "El ve ayak kontrolü" },
    en: { title: "Crown FUE micromotor", description: "Switch between continuous rotation and oscillation for long-hair FUE.", feature: "Hand and foot controls" },
  },
  {
    slug: "ertip-implantation-forceps-with-solid-handle", x: 38, y: 49,
    tr: { title: "Deliksiz ekim penseti", description: "Düz yüzeyli gövde, farklı uç uzunlukları ve üç açı seçeneğiyle sunulur.", feature: "4, 5, 6 ve 7 mm uçlar" },
    en: { title: "Implantation forceps", description: "A solid handle with a choice of four tip lengths and three tip angles.", feature: "4, 5, 6 and 7 mm tips" },
  },
  {
    slug: "three-shelf-stainless-steel-z-frame-stand", x: 20, y: 70,
    tr: { title: "Üç raflı Z sehpa", description: "Paslanmaz çelik raflar cihaz ve aksesuarları ayrı tutar. Dört tekerleğin ikisi frenlidir.", feature: "40 × 65 × 70 cm" },
    en: { title: "Three-shelf Z stand", description: "Three stainless steel shelves separate devices from accessories. Two of the four wheels have brakes.", feature: "40 × 65 × 70 cm" },
  },
  {
    slug: "comfort-vip-hair-transplant-and-aesthetic-treatment-chair", x: 78, y: 32,
    tr: { title: "Comfort VIP koltuk", description: "Saç ekimi ve medikal estetik için üç veya dört motorlu koltuğun döşeme rengini seçin.", feature: "11 döşeme rengi" },
    en: { title: "Comfort VIP chair", description: "Choose a three- or four-motor chair for hair transplantation and aesthetic treatments.", feature: "11 upholstery colours" },
  },
];
const [crown, forceps, shelf, chair] = placements.map(row => row.slug);
const punch = "serrated-motorized-fue-punch";
const sapphire = "crystal-sapphire-recipient-site-blade";
const stool = "medical-operator-stool-with-t-shaped-backrest";
const groups = [
  ["punches","Punchlar","Punches"],
  ["fue-micromotors","Mikromotorlar","Micromotors"],
  ["forceps","Pensetler","Forceps"],
  ["sapphire-blades-and-holders","Safir bıçaklar","Sapphire blades"],
  ["dhi-choi-implanters","DHI kalemleri","DHI implanters"],
  ["medical-chairs-and-tables","Koltuk ve sehpalar","Chairs and tables"],
];
const catalog = JSON.parse(readFileSync("src/lib/catalog/showroom.json","utf8"));
const images = [
  ["clinic-1536.webp","Comfort VIP, Crown, penset ve sehpa ile temsili klinik","Clinic illustration with Comfort VIP, Crown, forceps and a trolley"],
  ["crown-poster.jpg","Crown FUE mikromotor ve piyasemen","Crown FUE micromotor and handpiece"],
  [catalog.products[punch][1],"Yıldız uçlu punch detayı","Serrated punch tip"],
  [catalog.products[forceps][1],"Ekim penseti uçları","Implantation forceps tips"],
  ["about.webp","Ertıp mikromotor ve el aletleri","Ertip micromotor and instruments"],
  [catalog.products[stool][0],"Sırt destekli tabure","Operator stool"],
  ...groups.map(([slug,tr,en]) => [catalog.categories[slug],tr,en]),
  ...placements.map(p=>[catalog.products[p.slug][0],p.tr.title,p.en.title]),
];
const opts = {locale:"tr",fallbackLocale:false,overrideAccess:true,depth:0};
async function addMedia(payload) {
  const map = new Map();
  for (const [file,tr,en] of images) {
    if (map.has(file)) continue;
    const filename = "ertip-home-"+file;
    const data = readFileSync(path.join("public/showroom",file));
    const lookup = {...opts, collection:"media"};
    const old = (await payload.find({...lookup,limit:1,where:{filename:{equals:filename}}})).docs[0];
    if(old){
      assert.equal(old.alt,tr);
      assert.ok(readFileSync(path.join(payload.collections.media.config.upload.staticDir,filename)).equals(data));
    }
    const record = old || await payload.create({...lookup, data:{alt:tr},
      file:{name:filename,data,size:data.length,mimetype:file.endsWith(".jpg")?"image/jpeg":"image/webp"}, overwriteExistingFiles:false});
    assert.equal(record.filename,filename);
    if(!old || !(await payload.findByID({...lookup,id:record.id,locale:"en"})).alt) {
      await payload.update({...lookup,id:record.id,locale:"en",data:{alt:en}});
    }
    map.set(file,record.id);
  }
  return map;
}
function paragraph(text) {
  return {root:{children:[{children:[{detail:0,format:0,mode:"normal",style:"",text,type:"text",version:1}],direction:"ltr",format:"",indent:0,type:"paragraph",version:1,textFormat:0,textStyle:""}],direction:"ltr",format:"",indent:0,type:"root",version:1}};
}
function compose(page,locale,assets,products,categories) {
  const en=locale==="en";
  const t=(tr,english)=>en?english:tr;
  const product=slug=>products.get(slug);
  const photo=slug=>assets.get(catalog.products[slug][0]);
  const blocks=page.layout;
  const scene = {
    blockType:"productScene",eyebrow:t("Ertıp Medikal · 2005’ten beri","Ertip Medical · Since 2005"),
    title:t("Saç ekim aletleri ve klinik ekipmanları","Hair transplant instruments and clinic equipment"),
    description:t("Punch, penset, mikromotor ve koltuk modellerini inceleyin. Seçtiğiniz ürünler için tek seferde teklif alın.","Explore punches, forceps, micromotors and treatment chairs. Request one quote for your selection."),
    image:assets.get("clinic-1536.webp"),buttonText:t("Ürünleri incele","View products"),buttonLink:"/products",
    filmProduct:product(crown),filmLabel:t("Crown’u izle","Watch Crown"),
    points:placements.map(p=>({product:product(p.slug),image:photo(p.slug),x:p.x,y:p.y,...p[locale]})),
  };
  const strip = {
    blockType:"productCategoryShowcase",title:t("Ürün grupları","Product groups"),
    selectionMode:"manual",layoutMode:"strip",categories:groups.map(([slug])=>categories.get(slug)),
    tiles:groups.map(([slug,tr,english])=>({category:categories.get(slug),title:t(tr,english),image:assets.get(catalog.categories[slug])})),
    showProductCount:false,showDescription:false,includeChildProducts:true,alignment:"left",imageRatio:"3:2"
  };
  const stage = {
    blockType:"productStage",display:"spotlight",eyebrow:t("Uzun saç FUE","Long hair FUE"),
    items:[{product:product(crown), image:assets.get("crown-poster.jpg"), title:"Crown FUE", showFilm:true,
      description:t("Sürekli dönüş ve osilasyon tek cihazda. Dönüş açısını panelden ayarlayın, el veya ayak kontrolünü seçin.","Continuous rotation and oscillation in one micromotor. Set the angle on the control panel and choose hand or foot control.")}]
  };
  const tools = {
    blockType:"productStage",display:"cards",title:t("Uç tasarımına yakından bakın","A closer look at tip design"),
    items:[
      {product:product(punch),image:assets.get(catalog.products[punch][1]),title:t("Yıldız uçlu punch","Serrated punch"),description:t("İnce duvarlı gövde ve yıldız biçimli kesici kenar.","A thin-walled tube with a star-shaped cutting edge."),showFilm:true},
      {product:product(forceps),image:assets.get(catalog.products[forceps][1]),title:t("Ekim penseti","Implantation forceps"),description:t("Düz gövde, dört uç uzunluğu ve üç farklı açı.","A solid handle with four tip lengths and three angles."),showFilm:true},
      {product:product(sapphire),image:photo(sapphire),title:t("Kristal safir bıçak","Crystal sapphire blade"),description:t("Safir ucun profilini ve genişlik seçeneklerini inceleyin.","Explore the sapphire tip profile and available widths."),showFilm:true},
    ]
  };
  const equipment = {
    blockType:"productStage",display:"compact",title:t("Klinik ekipmanları","Clinic equipment"),
    buttonText:t("Tüm ekipmanlar","All equipment"),buttonLink:"/products?category=medical-chairs-and-tables",
    items:[
      {product:product(chair),image:photo(chair),title:t("Comfort VIP koltuk","Comfort VIP chair"),description:t("11 döşeme rengi","11 upholstery colours"),showFilm:false},
      {product:product(stool),image:photo(stool),title:t("T sırtlı tabure","T-back stool"),description:t("Ayak ve döşeme seçenekleri","Base and upholstery options"),showFilm:false},
      {product:product(shelf),image:photo(shelf),title:t("Üç raflı Z sehpa","Three-shelf Z trolley"),description:t("Paslanmaz çelik raflar","Stainless steel shelves"),showFilm:false},
    ],
  };
  const company={
    blockType:"mediaText",layoutMode:"split",imagePosition:"left",imageRatio:"landscape",imageFit:"cover",columnRatio:"equal",theme:"light",contentWidth:"wide",contentAlignment:"left",verticalAlignment:"center",
    image:assets.get("about.webp"),eyebrow:"ERTIP MEDICAL",title:t("2005’ten beri İstanbul’da","Based in Istanbul since 2005"),
    content:paragraph(t("Ertıp Medikal olarak saç ekimi için el aletleri, mikromotorlar ve klinik ekipmanları geliştiriyoruz. Ürün seçiminden teknik desteğe kadar ekibimizle doğrudan iletişim kurabilirsiniz.","At Ertip Medical, we develop hair transplant instruments, micromotors and clinic equipment. Talk directly to our team about product selection and technical support.")),
    buttonText:t("Ertıp’ı tanıyın","About Ertip"),buttonLink:"/about-us",
  };
  const guide={
    blockType:"actionGuide",title:t("Teklif nasıl alınır?","How to request a quote"),
    steps:(en?["Find your products by name or code.","Choose the options and add the products to your quote list.","Review quantities and send your contact details for pricing and delivery information."]:["Ürünleri adıyla veya koduyla bulun.","Seçenekleri belirleyin ve ürünleri teklif listenize ekleyin.","Adetleri kontrol edin. Fiyat ve teslimat bilgisi için iletişim bilgilerinizi gönderin."]).map(text=>({text})),
    buttonText:t("Kataloğa git","Browse catalog"),buttonLink:"/products",linksTitle:t("Bilgi ve destek","Information and support"),
    links:[["/quote-cart",t("Teklif listem","My quote list")],["/certificates",t("Kalite belgeleri ve sertifikalar","Quality documents and certificates")],["/contact",t("Ürün ve teknik destek","Product and technical support")]].map(([buttonLink,buttonText])=>({buttonLink,buttonText})),
  };
  const original=blocks.find(b=>b.blockType==="mediaText"&&["Medikal koltuk seçerken","Choosing a medical chair"].includes(b.title));
  const remaining=blocks.filter(b=>b!==original && b!==blocks[0] && b!==blocks.find(row=>row.blockType==="productCategoryShowcase") && b!==blocks.find(row=>row.blockType==="featuredProducts") &&
    !(b.blockType==="features"&&b.features?.length===4&&["/products","/certificates","/contact","/about-us"].every(link=>b.features.some(f=>f.link===link))));
  return [scene,strip,stage,tools,equipment,...(original?[{...original,layoutMode:"disclosure"}]:[]),company,guide,...remaining];
}

const source = async (payload,locale) => {
  const params={...opts,locale,collection:"pages"};
  const page=(await payload.find({...params,where:{slug:{equals:"home"}},limit:1})).docs[0];
  assert.equal(page?._status,"published");
  const latest=await payload.findByID({...params,id:page.id,draft:true});
  assert.equal(latest._status,"published","Skip page with drafts");
  if(page.layout[0].blockType==="productScene")return null;
  assert.equal(page.layout[0].blockType,"hero");
  assert.ok(["Medikal Çözümlerde Güvenilir İş Ortağınız","Your Trusted Partner for Medical Solutions"].includes(page.layout[0].heading));
  return page;
};
export async function run(payload) {
  const locales=["tr","en"];
  const pages=await Promise.all(locales.map(locale=>source(payload,locale)));
  if(!pages.some(Boolean))return;
  const lookup=async(collection,slugs)=>{
    const docs=(await payload.find({...opts,collection,pagination:false,
      where:{slug:{in:slugs},...(collection==="products"?{_status:{equals:"published"}}:{})}})).docs;
    const map=new Map(docs.map(d=>[d.slug,d.id]));
    for(const slug of slugs)assert.ok(map.has(slug),slug);
    return map;
  };
  const products=await lookup("products",[crown,forceps,shelf,chair,punch,sapphire,stool]);
  const categories=await lookup("categories",groups.map(row=>row[0]));
  const assets=await addMedia(payload);
  for(const locale of locales){
    const before=pages[locales.indexOf(locale)];
    if(!before)continue;
    const current=await source(payload,locale);
    assert.deepEqual(current.layout,before.layout);
    const layout=compose(current,locale,assets,products,categories);
    const saved=await payload.update({...opts,locale,collection:"pages",id:current.id,
      data:{layout,_status:"published"},draft:false});
    assert.equal(current.slug,saved.slug);
    assert.equal(current.title,saved.title);
    assert.deepEqual(layout.map(b=>b.blockType),saved.layout.map(b=>b.blockType));
  }
  for(const locale of locales){
    const page=(await payload.find({...opts,locale,collection:"pages",where:{slug:{equals:"home"}},depth:2,limit:1})).docs[0];
    assert.equal(page.layout[0].points.length,4);
    assert.equal(page.layout[1].tiles.length,6);
    assert.equal(page.layout[2].items[0].product.slug,crown);
    assert.equal(page.layout[3].items.length,3);
    console.info("Page studio",locale,page.layout.map(b=>b.blockType).join(","));
  }
}
if (serverEnv.publicSiteUrl==="https://ertip.progesor.net") {
  const config=(await import("../../src/payload.config.ts")).default;
  const payload=await getPayload({config});
  try {await run(payload)} finally {await payload.destroy()}
}

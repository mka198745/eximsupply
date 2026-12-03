import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import JSZip from "jszip";
import fs from "fs";
import { getStore } from "./src/server/database";
import { storageRouter, requireAdmin, adminSession } from "./src/server/storageRouter";
import { portalRouter } from "./src/server/portalRouter";
import { apiV1Router } from "./src/api/v1/router.js";
import { nextQuestion } from "./src/kahve/lib/assistant-flow.js";
import {
  analyzeTheme,
  generateCode,
  applySecurityFix,
  chatReply,
  seedKnowledgeBase,
  knowledgeStats,
} from "./src/server/ruleEngine";
import {
  EMAIL_RE,
  buildReference,
  str,
  strArray,
  strOrNull,
  strRecord,
  type FieldErrors,
} from "./src/kahve/lib/validation.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Increase payload size limit to accommodate theme files
app.use(express.json({ limit: "20mb" }));

getStore();
seedKnowledgeBase();
app.use("/api/storage", storageRouter);

// Mount EXIMERA Buyer Portal API (company-scoped, session-based)
app.use("/api/portal", portalRouter);

// Mount EXIMERA Zero-Trust API Architecture System
app.use("/api/v1", apiV1Router);

// Helper function to scan files recursively
function readDirRecursive(dirPath: string): { [key: string]: string } {
  const result: { [key: string]: string } = {};
  
  function scan(currentPath: string, relativePath: string = "") {
    if (!fs.existsSync(currentPath)) return;
    const stats = fs.statSync(currentPath);
    if (stats.isDirectory()) {
      const files = fs.readdirSync(currentPath);
      for (const file of files) {
        if (["node_modules", ".git", "dist", "data", ".cache", ".env"].includes(file) || (file.startsWith(".env.") && file!==".env.example")) continue;
        scan(path.join(currentPath, file), relativePath ? `${relativePath}/${file}` : file);
      }
    } else {
      const ext = path.extname(currentPath).toLowerCase();
      // Exclude binary styles/documents
      const binaryExtensions = [".png", ".jpg", ".jpeg", ".gif", ".ico", ".zip", ".mo", ".pdf", ".woff", ".woff2", ".ttf", ".sqlite", ".sqlite-wal", ".sqlite-shm", ".db"];
      if (binaryExtensions.includes(ext)) {
        return;
      }
      try {
        const content = fs.readFileSync(currentPath, "utf-8");
        result[relativePath] = content;
      } catch (err) {
        console.error(`Error reading file ${currentPath}:`, err);
      }
    }
  }
  
  scan(dirPath);
  return result;
}

// API endpoint to load real files from eximera-nexus and plugins
app.get("/api/workspace-files", requireAdmin, (req, res) => {
  try {
    const themeDir = path.join(process.cwd(), "eximera-nexus");
    const pluginsDir = path.join(process.cwd(), "plugins");
    
    const themeFiles = readDirRecursive(themeDir);
    const pluginFiles = readDirRecursive(pluginsDir);
    
    res.json({ themeFiles, pluginFiles });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to load workspace files." });
  }
});

// API endpoint to save changes directly to disk
app.post("/api/save-file", requireAdmin, (req, res) => {
  try {
    const { filepath, fileType, content } = req.body;
    if (!filepath || content === undefined) {
      res.status(400).json({ error: "filepath and content are required." });
      return;
    }
    
    const rootDir = fileType === "plugin" ? "plugins" : "eximera-nexus";
    const fullPath = path.join(process.cwd(), rootDir, filepath);
    
    const parentDir = path.dirname(fullPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    
    fs.writeFileSync(fullPath, content, "utf-8");
    res.json({ success: true, message: `File saved successfully at ${filepath}` });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save file." });
  }
});

// Compatibility routes below use the same SQLite state as the React application.
function readBlogStore(): {posts:any[];categories:any[];tags:any[];comments:any[]} {
  const db=getStore();
  return {posts:db.json('wxm_blog_posts',[]),categories:db.json('wxm_blog_categories',[]),tags:db.json('wxm_blog_tags',[]),comments:db.json('wxm_blog_comments',[])};
}
function writeBlogStore(store: {posts:any[];categories:any[];tags:any[];comments:any[]}) {
  const db=getStore();db.transaction(()=>{for(const [key,value] of Object.entries(store))db.put('wxm_blog_'+key,JSON.stringify(value));});
}

// PHP Blog REST API & Package Download Routes
app.all("/php/api.php", async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  const action = (req.query.action || req.body?.action || "get_posts") as string;
  const administrator=adminSession(req);
  const readActions=['get_posts','get_post_by_slug','get_categories','get_tags','get_comments'];
  if(!readActions.includes(action)){
    if(!administrator)return res.status(401).json({error:'Yönetici oturumu gerekli.'});
    if(req.method!=='POST'||req.headers['x-wxm-request']!=='1')return res.status(403).json({error:'Yazma isteği doğrulanamadı.'});
  }
  const store = readBlogStore();
  if(!administrator){store.posts=store.posts.filter(p=>p.status==='published');store.comments=store.comments.filter(c=>c.status==='approved').map(({authorEmail,...c})=>c);}


  // 1. Get Posts
  if (action === "get_posts") {
    const statusFilter = (req.query.status as string) || "published";
    const categoryFilter = req.query.category as string;
    const searchFilter = ((req.query.search as string) || "").toLowerCase().trim();

    let filtered = [...store.posts];

    if (statusFilter !== "all") {
      filtered = filtered.filter((p) => (p.status || "published") === statusFilter);
    }

    if (categoryFilter && categoryFilter !== "all") {
      filtered = filtered.filter(
        (p) =>
          (p.category && p.category.toLowerCase() === categoryFilter.toLowerCase()) ||
          (p.category_name && p.category_name.toLowerCase() === categoryFilter.toLowerCase())
      );
    }

    if (searchFilter) {
      filtered = filtered.filter(
        (p) =>
          (p.title && p.title.toLowerCase().includes(searchFilter)) ||
          (p.excerpt && p.excerpt.toLowerCase().includes(searchFilter)) ||
          (p.content && p.content.toLowerCase().includes(searchFilter)) ||
          (Array.isArray(p.tags) && p.tags.some((t: string) => t.toLowerCase().includes(searchFilter)))
      );
    }

    // Format fields so both PHP API format and React BlogPost interface are supported
    const mapped = filtered.map((p) => {
      const matchedCat = store.categories.find(
        (c) => c.name.toLowerCase() === (p.category || "").toLowerCase()
      );
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt || "",
        content: p.content || "",
        category_id: matchedCat?.id || p.category_id || 1,
        category_name: p.category || matchedCat?.name || "Quality Control",
        category: p.category || matchedCat?.name || "Quality Control",
        category_color: matchedCat?.color || p.category_color || "bg-blue-500/10 text-blue-400 border-blue-500/20",
        author: p.author || "Selim Arslan",
        author_role: p.authorRole || p.author_role || "Chief Quality Officer",
        authorRole: p.authorRole || p.author_role || "Chief Quality Officer",
        author_avatar: p.authorAvatar || p.author_avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
        featured_image: p.featuredImage || p.featured_image || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200",
        featuredImage: p.featuredImage || p.featured_image || "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200",
        status: p.status || "published",
        featured: Boolean(p.featured),
        views: Number(p.views) || 0,
        likes: Number(p.likes) || 0,
        read_time: p.readTime || p.read_time || "5 min",
        readTime: p.readTime || p.read_time || "5 min",
        tags: Array.isArray(p.tags) ? p.tags : [],
        created_at: p.publishedAt ? `${p.publishedAt} 10:00:00` : (p.created_at || "2026-01-15 10:00:00"),
        publishedAt: p.publishedAt || "2026-01-15",
        updatedAt: p.updatedAt || p.publishedAt || "2026-01-15",
        seoTitle: p.seoTitle || p.title,
        seoDescription: p.seoDescription || p.excerpt,
        seoKeywords: p.seoKeywords || "",
        emoji: p.emoji || "📝"
      };
    });

    return res.json({
      success: true,
      count: mapped.length,
      data: mapped
    });
  }

  // 2. Get Single Post By Slug
  if (action === "get_post_by_slug") {
    const slug = (req.query.slug || req.body?.slug || "") as string;
    const post = store.posts.find((p) => p.slug === slug || String(p.id) === slug);
    if (!post) {
      return res.status(404).json({ success: false, message: "Yazı bulunamadı." });
    }
    const postComments = store.comments.filter(
      (c) => c.postId === post.id && c.status === "approved"
    );
    const matchedCat = store.categories.find(
      (c) => c.name.toLowerCase() === (post.category || "").toLowerCase()
    );
    return res.json({
      success: true,
      data: {
        ...post,
        category_name: post.category || matchedCat?.name || "Quality Control",
        category_color: matchedCat?.color || "bg-blue-500/10 text-blue-400",
        comments: postComments
      }
    });
  }

  // 3. Get Categories
  if (action === "get_categories") {
    const mappedCategories = store.categories.map((c) => {
      const count = store.posts.filter(
        (p) => (p.category || "").toLowerCase() === c.name.toLowerCase() && p.status !== "trash"
      ).length;
      return {
        ...c,
        post_count: count,
        postCount: count
      };
    });
    return res.json({
      success: true,
      data: mappedCategories
    });
  }

  // 4. Get Tags
  if (action === "get_tags") {
    const mappedTags = store.tags.map((t) => {
      const count = store.posts.filter(
        (p) => Array.isArray(p.tags) && p.tags.some((tag: string) => tag.toLowerCase() === t.name.toLowerCase())
      ).length;
      return {
        ...t,
        post_count: count,
        postCount: count
      };
    });
    return res.json({
      success: true,
      data: mappedTags
    });
  }

  // 5. Get Comments
  if (action === "get_comments") {
    const postId = req.query.post_id as string;
    let list = [...store.comments];
    if (postId) {
      list = list.filter((c) => c.postId === postId);
    }
    return res.json({
      success: true,
      data: list
    });
  }

  // 6. Save or Update Post
  if (action === "save_post") {
    const postData = req.body?.post || req.body;
    if (!postData || !postData.title) {
      return res.status(400).json({ success: false, message: "Geçersiz yazı verisi." });
    }

    const postId = postData.id || `post-${Date.now()}`;
    const existingIndex = store.posts.findIndex((p) => p.id === postId || (postData.slug && p.slug === postData.slug));

    const updatedPost = {
      ...postData,
      id: postId,
      title: postData.title,
      slug: postData.slug || postData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      updatedAt: new Date().toISOString().split("T")[0]
    };

    if (existingIndex >= 0) {
      store.posts[existingIndex] = { ...store.posts[existingIndex], ...updatedPost };
    } else {
      store.posts.unshift(updatedPost);
    }

    writeBlogStore(store);
    return res.json({
      success: true,
      message: "Yazı başarıyla kaydedildi.",
      data: updatedPost
    });
  }

  // 7. Delete Post
  if (action === "delete_post") {
    const postId = req.query.id || req.body?.id;
    const permanent = req.query.permanent === "true" || req.body?.permanent === true;

    if (!postId) {
      return res.status(400).json({ success: false, message: "Yazı ID belirtilmedi." });
    }

    if (permanent) {
      store.posts = store.posts.filter((p) => p.id !== postId && String(p.id) !== String(postId));
    } else {
      store.posts = store.posts.map((p) =>
        p.id === postId || String(p.id) === String(postId) ? { ...p, status: "trash" } : p
      );
    }

    writeBlogStore(store);
    return res.json({
      success: true,
      message: permanent ? "Yazı kalıcı olarak silindi." : "Yazı çöpe taşındı."
    });
  }

  // 8. Save Category
  if (action === "save_category") {
    const catData = req.body?.category || req.body;
    if (!catData || !catData.name) {
      return res.status(400).json({ success: false, message: "Kategori adı gerekli." });
    }
    const catId = catData.id || `cat-${Date.now()}`;
    const idx = store.categories.findIndex((c) => c.id === catId || c.slug === catData.slug);
    const newCat = {
      id: catId,
      name: catData.name,
      slug: catData.slug || catData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: catData.description || "",
      color: catData.color || "bg-blue-500/10 text-blue-400 border-blue-500/20",
      icon: catData.icon || "📁",
      postCount: Number(catData.postCount) || 0
    };
    if (idx >= 0) {
      store.categories[idx] = newCat;
    } else {
      store.categories.push(newCat);
    }
    writeBlogStore(store);
    return res.json({ success: true, message: "Kategori kaydedildi.", data: newCat });
  }

  // 9. Delete Category
  if (action === "delete_category") {
    const catId = req.query.id || req.body?.id;
    store.categories = store.categories.filter((c) => c.id !== catId && String(c.id) !== String(catId));
    writeBlogStore(store);
    return res.json({ success: true, message: "Kategori silindi." });
  }

  // 10. Save / Delete Tag
  if (action === "save_tag") {
    const tagData = req.body?.tag || req.body;
    if (!tagData || !tagData.name) return res.status(400).json({ success: false, message: "Etiket adı gerekli." });
    const tagId = tagData.id || `tag-${Date.now()}`;
    const idx = store.tags.findIndex((t) => t.id === tagId || t.name.toLowerCase() === tagData.name.toLowerCase());
    const newTag = {
      id: tagId,
      name: tagData.name,
      slug: tagData.slug || tagData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      postCount: Number(tagData.postCount) || 0
    };
    if (idx >= 0) store.tags[idx] = newTag;
    else store.tags.push(newTag);
    writeBlogStore(store);
    return res.json({ success: true, message: "Etiket kaydedildi.", data: newTag });
  }

  if (action === "delete_tag") {
    const tagId = req.query.id || req.body?.id;
    store.tags = store.tags.filter((t) => t.id !== tagId && String(t.id) !== String(tagId));
    writeBlogStore(store);
    return res.json({ success: true, message: "Etiket silindi." });
  }

  // 11. Add / Moderate Comment
  if (action === "add_comment" || action === "save_comment") {
    const commData = req.body?.comment || req.body;
    if (!commData) return res.status(400).json({ success: false, message: "Yorum verisi eksik." });
    const commId = commData.id || `comm-${Date.now()}`;
    const idx = store.comments.findIndex((c) => c.id === commId);
    if (idx >= 0) {
      store.comments[idx] = { ...store.comments[idx], ...commData };
    } else {
      store.comments.unshift({
        id: commId,
        postId: commData.postId || commData.post_id || "post-1",
        postTitle: commData.postTitle || commData.post_title || "Genel",
        authorName: commData.authorName || commData.author_name || "Ziyaretçi",
        authorEmail: commData.authorEmail || commData.author_email || "",
        content: commData.content || "",
        createdAt: new Date().toISOString().replace("T", " ").substring(0, 16),
        status: commData.status || "pending",
        likes: 0
      });
    }
    writeBlogStore(store);
    return res.json({ success: true, message: "Yorum kaydedildi." });
  }

  // 12. Sync All Blog State (Bulk sync from WXM Admin Panel)
  if (action === "sync_all") {
    const payload = req.body;
    if (Array.isArray(payload.posts)) store.posts = payload.posts;
    if (Array.isArray(payload.categories)) store.categories = payload.categories;
    if (Array.isArray(payload.tags)) store.tags = payload.tags;
    if (Array.isArray(payload.comments)) store.comments = payload.comments;
    writeBlogStore(store);
    return res.json({ success: true, message: "Tüm blog verisi başarıyla senkronize edildi." });
  }

  return res.json({
    success: true,
    action,
    message: "WXM Persistent PHP REST API Endpoint Aktif ve Çalışıyor",
    timestamp: new Date().toISOString()
  });
});

// Legacy installation paths cannot create a second, conflicting data source.
app.get('/php/WXM_PHP_Blog_CMS_Paketi.zip',(_req,res)=>res.status(410).json({error:'MySQL/PHP paketi kaldırıldı. Sistem Node.js ve SQLite kullanıyor.'}));
app.get('/php/blog.php',(_req,res)=>res.redirect(308,'/blog'));
app.all('/php/install_blog.php',(_req,res)=>res.status(410).json({error:'Kurulum sihirbazı kaldırıldı. SQLite sunucu başlangıcında hazırlanır.'}));

// Serve static files from /public folder
// Never let browsers reuse a stale HTML/JS bundle across deploys: a stale
// bundle can keep driving writes with an old session and surface 403s.
app.use((req, res, next) => {
  // Prevent stale bundles/HTML from being reused after a deploy. A stale bundle
  // can keep using a dead session cookie and show a persistent 403 save error.
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  next();
});
app.use(express.static(path.join(process.cwd(), "public")));

// ── Kahve Page Backend API Routes (/api/rfq, /api/sample-request, /api/assistant, /api/contact, /api/health) ──
interface CoffeeStore { rfqRequests:any[];sampleRequests:any[];assistantBriefs:any[];contactMessages:any[] }
function readCoffeeStore():CoffeeStore {
  const db=getStore();return {rfqRequests:db.records('coffee:rfqRequests'),sampleRequests:db.records('coffee:sampleRequests'),assistantBriefs:db.records('coffee:assistantBriefs'),contactMessages:db.records('coffee:contactMessages')};
}
function writeCoffeeStore(store:CoffeeStore){
  const db=getStore();db.transaction(()=>{
    for(const [collection,items] of Object.entries(store)){
      const existing=new Set(db.records('coffee:'+collection).map((r:any)=>r.reference));
      for(const item of items)if(!existing.has(item.reference))db.addRecord('coffee:'+collection,item);
    }
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, status: "healthy", database: "SQLite", timestamp: new Date().toISOString() });
});

app.post("/api/rfq", (req, res) => {
  const data = (req.body ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const companyName = str(data.companyName, 200);
  const contactPerson = str(data.contactPerson, 200);
  const email = str(data.email, 200);
  const country = str(data.country, 120);
  const companyType = str(data.companyType, 120);
  const coffeeType = str(data.coffeeType, 120);
  const productForm = str(data.productForm, 120);

  if (!companyName) errors.companyName = "Şirket adı zorunludur.";
  if (!contactPerson) errors.contactPerson = "İlgili kişi zorunludur.";
  if (!email) errors.email = "Kurumsal e-posta zorunludur.";
  else if (!EMAIL_RE.test(email)) errors.email = "Geçerli bir e-posta adresi giriniz.";
  if (!country) errors.country = "Ülke zorunludur.";
  if (!companyType) errors.companyType = "Şirket türü seçiniz.";
  if (!coffeeType) errors.coffeeType = "Kahve türü seçiniz.";
  if (!productForm) errors.productForm = "Ürün formu seçiniz.";

  if (Object.keys(errors).length > 0) {
    res.status(422).json({ ok: false, errors, message: "Lütfen işaretli alanları kontrol edin." });
    return;
  }

  const reference = buildReference("RFQ");
  try {
    const store = readCoffeeStore();
    store.rfqRequests.push({
      reference,
      companyName,
      contactPerson,
      email,
      phone: strOrNull(data.phone, 64),
      country,
      companyType,
      website: strOrNull(data.website, 250),
      coffeeType,
      productForm,
      commercialName: strOrNull(data.commercialName, 200),
      varietal: strOrNull(data.varietal, 200),
      originPreference: strOrNull(data.originPreference, 200),
      growingRegion: strOrNull(data.growingRegion, 200),
      processingMethod: strOrNull(data.processingMethod, 120),
      application: strOrNull(data.application, 200),
      technicalRequirements: strRecord(data.technicalRequirements),
      analysisRequests: strArray(data.analysisRequests),
      quantity: strOrNull(data.quantity, 80),
      quantityUnit: strOrNull(data.quantityUnit, 16),
      orderFrequency: strOrNull(data.orderFrequency, 80),
      packagingPreference: strOrNull(data.packagingPreference, 200),
      destinationCountry: strOrNull(data.destinationCountry, 120),
      destinationPort: strOrNull(data.destinationPort, 160),
      incoterm: strOrNull(data.incoterm, 16),
      targetDeliveryDate: strOrNull(data.targetDeliveryDate, 40),
      paymentTerms: strOrNull(data.paymentTerms, 200),
      notes: strOrNull(data.notes, 4000),
      createdAt: new Date().toISOString(),
    });
    writeCoffeeStore(store);
  } catch (error) {
    console.error("RFQ insert failed", error);
    res.status(500).json({
      ok: false,
      message: "Talebiniz kaydedilemedi. Lütfen daha sonra tekrar deneyin veya iletişim bölümündeki kanalları kullanın.",
    });
    return;
  }

  res.json({
    ok: true,
    reference,
    message: "Teklif talebiniz kaydedildi. Ticari ekip talebinizi inceleyerek tedarik seçeneklerini değerlendirecektir.",
  });
});

app.post("/api/sample-request", (req, res) => {
  const data = (req.body ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const companyName = str(data.companyName, 200);
  const contactPerson = str(data.contactPerson, 200);
  const email = str(data.email, 200);
  const country = str(data.country, 120);
  const coffeeType = str(data.coffeeType, 120);
  const productForm = str(data.productForm, 120);

  if (!companyName) errors.companyName = "Şirket adı zorunludur.";
  if (!contactPerson) errors.contactPerson = "İlgili kişi zorunludur.";
  if (!email) errors.email = "Kurumsal e-posta zorunludur.";
  else if (!EMAIL_RE.test(email)) errors.email = "Geçerli bir e-posta adresi giriniz.";
  if (!country) errors.country = "Ülke zorunludur.";
  if (!coffeeType) errors.coffeeType = "Kahve türü seçiniz.";
  if (!productForm) errors.productForm = "Ürün formu seçiniz.";

  if (Object.keys(errors).length > 0) {
    res.status(422).json({ ok: false, errors, message: "Lütfen işaretli alanları kontrol edin." });
    return;
  }

  const reference = buildReference("SMP");
  try {
    const store = readCoffeeStore();
    store.sampleRequests.push({
      reference,
      companyName,
      contactPerson,
      email,
      phone: strOrNull(data.phone, 64),
      country,
      coffeeType,
      productForm,
      originPreference: strOrNull(data.originPreference, 200),
      processingMethod: strOrNull(data.processingMethod, 120),
      application: strOrNull(data.application, 200),
      technicalSpecs: strOrNull(data.technicalSpecs, 2000),
      sampleQuantity: strOrNull(data.sampleQuantity, 80),
      deliveryCountry: strOrNull(data.deliveryCountry, 120),
      requestedDocuments: strArray(data.requestedDocuments),
      sensoryEvaluation: strOrNull(data.sensoryEvaluation, 120),
      notes: strOrNull(data.notes, 4000),
      createdAt: new Date().toISOString(),
    });
    writeCoffeeStore(store);
  } catch (error) {
    console.error("Sample request insert failed", error);
    res.status(500).json({
      ok: false,
      message: "Numune talebiniz kaydedilemedi. Lütfen daha sonra tekrar deneyin veya iletişim kanallarını kullanın.",
    });
    return;
  }

  res.json({
    ok: true,
    reference,
    message: "Numune talebiniz kaydedildi. Numune bulunabilirliği, maliyeti ve gönderim koşulları tedarikçi onayına bağlı olarak değerlendirilecektir.",
  });
});

app.post("/api/assistant", (req, res) => {
  const data = (req.body ?? {}) as Record<string, unknown>;
  const answers = strRecord(data.answers);
  const finalize = data.finalize === true;

  if (!finalize) {
    const q = nextQuestion(answers);
    res.json({
      ok: true,
      mode: "rule-based",
      aiIntegration: false,
      question: q
        ? {
            key: q.key,
            question: q.question,
            options: q.options ?? null,
            free: !!q.free,
            placeholder: q.placeholder ?? null,
          }
        : null,
      completed: q === null,
    });
    return;
  }

  const email = str(data.email, 200);
  if (!email || !EMAIL_RE.test(email)) {
    res.status(422).json({
      ok: false,
      errors: { email: "Özetin iletilmesi için geçerli bir kurumsal e-posta gereklidir." },
      message: "Geçerli bir e-posta adresi giriniz.",
    });
    return;
  }

  const reference = buildReference("AIB");
  try {
    const store = readCoffeeStore();
    store.assistantBriefs.push({
      reference,
      answers,
      email,
      createdAt: new Date().toISOString(),
    });
    writeCoffeeStore(store);
  } catch (error) {
    console.error("Assistant brief insert failed", error);
    res.status(500).json({ ok: false, message: "Görüşme özeti kaydedilemedi. Lütfen tekrar deneyin." });
    return;
  }

  res.json({
    ok: true,
    reference,
    mode: "rule-based",
    aiIntegration: false,
    message: "Görüşme özeti kaydedildi. Eksik teknik veriler tedarikçi teyidi ve analiz raporlarıyla doğrulanacaktır.",
  });
});

app.post("/api/contact", (req, res) => {
  const data = (req.body ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const name = str(data.name, 200);
  const email = str(data.email, 200);
  const message = str(data.message, 4000);

  if (!name) errors.name = "Ad soyad zorunludur.";
  if (!email) errors.email = "E-posta zorunludur.";
  else if (!EMAIL_RE.test(email)) errors.email = "Geçerli bir e-posta adresi giriniz.";
  if (!message) errors.message = "Mesaj alanı zorunludur.";
  else if (message.length < 10) errors.message = "Mesaj en az 10 karakter olmalıdır.";

  if (Object.keys(errors).length > 0) {
    res.status(422).json({ ok: false, errors, message: "Lütfen işaretli alanları kontrol edin." });
    return;
  }

  const reference = buildReference("MSG");
  try {
    const store = readCoffeeStore();
    store.contactMessages.push({
      reference,
      name,
      company: strOrNull(data.company, 200),
      email,
      phone: strOrNull(data.phone, 64),
      subject: strOrNull(data.subject, 200),
      message,
      createdAt: new Date().toISOString(),
    });
    writeCoffeeStore(store);
  } catch (error) {
    console.error("Contact insert failed", error);
    res.status(500).json({ ok: false, message: "Mesajınız kaydedilemedi. Lütfen tekrar deneyin." });
    return;
  }

  res.json({
    ok: true,
    reference,
    message: "Mesajınız kaydedildi. Ticari ekip en kısa sürede değerlendirecektir.",
  });
});

// Endpoint to download System Tech & Architecture PDF Report
app.get("/api/download-system-pdf", (req, res) => {
  const pdfPath = path.join(process.cwd(), "public", "Sistem_Teknoloji_ve_Mimari_Raporu.pdf");
  if (fs.existsSync(pdfPath)) {
    if (req.query.format === "base64") {
      const fileBuffer = fs.readFileSync(pdfPath);
      res.json({
        success: true,
        filename: "Sistem_Teknoloji_ve_Mimari_Raporu.pdf",
        base64: fileBuffer.toString("base64")
      });
      return;
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'inline; filename="Sistem_Teknoloji_ve_Mimari_Raporu.pdf"');
    res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
    fs.createReadStream(pdfPath).pipe(res);
  } else {
    res.status(404).json({ error: "Sistem PDF raporu bulunamadı." });
  }
});

// Endpoint to download PDF Setup Guide
app.get("/api/download-setup-guide-pdf", (req, res) => {
  const pdfPath = path.join(process.cwd(), "public", "WXM_Veritabani_ve_Hosting_Kurulum_Rehberi.pdf");
  if (fs.existsSync(pdfPath)) {
    if (req.query.format === "base64") {
      const fileBuffer = fs.readFileSync(pdfPath);
      res.json({
        success: true,
        filename: "WXM_Veritabani_ve_Hosting_Kurulum_Rehberi.pdf",
        base64: fileBuffer.toString("base64")
      });
      return;
    }
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="WXM_Veritabani_ve_Hosting_Kurulum_Rehberi.pdf"');
    res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
    fs.createReadStream(pdfPath).pipe(res);
  } else {
    res.status(404).json({ error: "PDF rehber dosyası bulunamadı." });
  }
});

// Remote MySQL credentials / arbitrary SQL execution are no longer supported.
app.all(['/api/db/test-connection','/api/db/create-database','/api/db/execute-query'],requireAdmin,(_req,res)=>res.status(410).json({error:'Sistem SQLite kullanıyor. /api/storage/database endpointini kullanın.'}));

// ── Kural tabanlı yapay zeka endpoint'leri (LLM'siz) ───────────────────────
// Tüm yanıtlar src/server/ruleEngine.ts kural motoru tarafından üretilir:
//   - analyze-theme: dosya içi deterministik analiz (kural setleri)
//   - generate-code: anahtar kelime ile seçilen kod iskeletleri (template)
//   - apply-security-fix: deterministik güvenlik düzenleme kuralları
//   - chat: SQLite bilgi havuzlu intent/entity eşleşmesi

app.post("/api/gemini/analyze-theme", requireAdmin, (req, res) => {
  try {
    const { files } = req.body;

    if (!files || typeof files !== "object") {
      res.status(400).json({ error: "Dosya listesi sağlanmadı." });
      return;
    }

    const analysis = analyzeTheme(files);
    res.json(analysis);
  } catch (error: any) {
    console.error("Error in analyze-theme:", error);
    res.status(500).json({ error: error.message || "Tema analizi başarısız." });
  }
});

app.post("/api/gemini/generate-code", requireAdmin, (req, res) => {
  try {
    const { prompt, currentFile, files, plugins, type } = req.body;

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "İstek (prompt) zorunlu." });
      return;
    }

    const result = generateCode(prompt, currentFile, files, plugins);
    res.json(result);
  } catch (error: any) {
    console.error("Error in generate-code:", error);
    res.status(500).json({ error: error.message || "Kod üretilemedi." });
  }
});

app.post("/api/gemini/apply-security-fix", requireAdmin, (req, res) => {
  try {
    const { finding, files, plugins } = req.body;

    if (!finding || typeof finding !== "object") {
      res.status(400).json({ error: "Bulgu (finding) zorunlu." });
      return;
    }

    const result = applySecurityFix(finding, files || {}, plugins || {});
    res.json(result);
  } catch (error: any) {
    console.error("Error in apply-security-fix:", error);
    res.status(500).json({ error: error.message || "Güvenlik düzeltisi uygulanamadı." });
  }
});

app.post("/api/gemini/chat", requireAdmin, (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "Geçersiz mesaj listesi." });
      return;
    }

    const reply = chatReply(messages);
    res.json({ reply });
  } catch (error: any) {
    console.error("Error in chat:", error);
    res.status(500).json({ error: error.message || "Sohbet yanıtı üretilemedi." });
  }
});

// Export Theme and Plugin files as a structured ZIP file
app.post("/api/export-zip", requireAdmin, async (req, res) => {
  try {
    const { files, plugins, themeName } = req.body;
    if (!files || typeof files !== "object") {
       res.status(400).json({ error: "Invalid files map." });
       return;
    }

    const zip = new JSZip();
    const themeFolderSlug = (themeName || "my-wp-theme")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9_-]/g, "-");

    const hasPlugins = plugins && Object.keys(plugins).length > 0;

    if (hasPlugins) {
      // Create a full wp-content structure for ease of distribution
      const wpContent = zip.folder("wp-content");
      if (!wpContent) throw new Error("Could not create wp-content directory inside ZIP.");
      
      const themesDir = wpContent.folder("themes");
      const pluginsDir = wpContent.folder("plugins");
      
      const themeSubFolder = themesDir?.folder(themeFolderSlug);
      if (!themeSubFolder) throw new Error("Could not create theme directory inside ZIP.");

      // Add all theme files
      for (const [filename, content] of Object.entries(files)) {
        themeSubFolder.file(filename, content as string);
      }

      // Add all plugin files
      for (const [filepath, content] of Object.entries(plugins)) {
        pluginsDir?.file(filepath, content as string);
      }
    } else {
      // Plain theme export
      const themeFolder = zip.folder(themeFolderSlug);
      if (!themeFolder) {
        throw new Error("Could not create theme directory inside ZIP.");
      }
      for (const [filename, content] of Object.entries(files)) {
        themeFolder.file(filename, content as string);
      }
    }

    // Generate zip buffer
    const contentBuffer = await zip.generateAsync({ type: "nodebuffer" });

    const zipName = hasPlugins ? `${themeFolderSlug}-with-plugins.zip` : `${themeFolderSlug}.zip`;

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", `attachment; filename=${zipName}`);
    res.send(contentBuffer);
  } catch (error: any) {
    console.error("Error exporting zip:", error);
    res.status(500).json({ error: error.message || "Failed to generate zip download." });
  }
});

// Vite Developer Setup or Production Asset Serving
async function startServer() {
  // Intercept requests for specific static HTML routes and serve them through the React SPA.
  // This prevents the physical, outdated .html files in the root folder from being served directly.
  app.get(["/tedarikci.html", "/satis-partnerimiz-ol.html", "/tedarikcimiz-ol.html", "/urunlerimiz.html"], (req, res, next) => {
    if (process.env.NODE_ENV !== "production") {
      req.url = "/index.html";
      next();
    } else {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, allowedHosts: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.use((req, res, next) => {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      next();
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`WordPress Theme Companion running on http://localhost:${PORT}`);
  });
}

startServer();

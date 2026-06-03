import * as cheerio from "cheerio";
import { prisma } from "./prisma";

export interface ClassifyResult {
  source: string;
  category: string;
  tags: string[];
  title: string;
  description: string;
}

const BIOMED_KEYWORDS: Record<string, string[]> = {
  cancer: ["cancer", "carcinoma", "tumor", "neoplasm", "malignancy", "oncology", "melanoma", "leukemia", "lymphoma", "sarcoma", "glioma", "breast cancer", "lung cancer", "colorectal", "prostate cancer", "pancreatic cancer", "liver cancer"],
  genomics: ["genomics", "genome", "genomic", "dna", "rna-seq", "rna", "transcriptome", "transcriptomics", "gene expression", "microarray", "sequencing", "single cell", "scrna-seq", "scRNA", "atac-seq", "chip-seq", "whole genome", "wgs", "wes", "exome"],
  epigenomics: ["epigenomics", "epigenetic", "methylation", "histone", "chromatin", "atac"],
  proteomics: ["proteomics", "protein", "mass spectrometry", "proteome"],
  metabolomics: ["metabolomics", "metabolite", "metabolic"],
  human: ["human", "homo sapiens", "patient", "clinical", "hsa"],
  mouse: ["mouse", "mus musculus", "mmu", "mm10", "mm9"],
  other_organism: ["rat", "zebrafish", "danio rerio", "drosophila", "c elegans", "arabidopsis", "yeast", "s cerevisiae", "pig", "monkey", "rhesus"],
};

function detectSource(url: string): string {
  if (url.includes("ncbi.nlm.nih.gov/geo/")) return "GEO";
  if (url.includes("portal.gdc.cancer.gov")) return "TCGA";
  if (url.includes("ncbi.nlm.nih.gov/sra")) return "SRA";
  if (url.includes("ebi.ac.uk/arrayexpress") || url.includes("ebi.ac.uk/biostudies")) return "ArrayExpress";
  if (url.includes("encodeproject.org")) return "ENCODE";
  return "其他";
}

async function fetchWithRetry(url: string, retries = 2): Promise<string> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; BioDB/1.0)" },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) return await res.text();
      if (res.status === 429 || res.status >= 500) continue;
    } catch {
      if (i === retries) throw new Error("Failed to fetch URL after retries");
    }
  }
  throw new Error("Failed to fetch URL");
}

async function classifyGEO(html: string): Promise<Omit<ClassifyResult, "source">> {
  const $ = cheerio.load(html);
  let organism = "Unknown";
  let expType = "Unknown";
  const tags: string[] = [];

  const title = $("title").text().trim() || "GEO Record";

  $("td").each((_, el) => {
    const text = $(el).text().trim();
    if (text.startsWith("Organism:")) {
      organism = text.replace("Organism:", "").trim();
      if (organism.toLowerCase().includes("homo sapiens") || organism.toLowerCase().includes("human")) organism = "Human";
      else if (organism.toLowerCase().includes("mus musculus") || organism.toLowerCase().includes("mouse")) organism = "Mouse";
    }
  });

  const seriesMatch = title.match(/GSE\d+/i);
  if (seriesMatch) tags.push(seriesMatch[0]);

  const platformMatch = title.match(/GPL\d+/i);
  if (platformMatch) tags.push(platformMatch[0]);

  const textLower = $("body").text().toLowerCase();
  if (textLower.includes("rna-seq") || textLower.includes("rna seq")) expType = "RNA-Seq";
  else if (textLower.includes("microarray") || textLower.includes("expression profiling by array")) expType = "Microarray";
  else if (textLower.includes("chip-seq") || textLower.includes("chip seq")) expType = "ChIP-Seq";
  else if (textLower.includes("atac-seq")) expType = "ATAC-Seq";
  else if (textLower.includes("methylation") || textLower.includes("bisulfite")) expType = "Methylation";
  else if (textLower.includes("single cell")) expType = "Single Cell";
  else expType = "Expression";

  const category = `GEO > ${organism} > ${expType}`;
  const description = $('meta[name="description"]').attr("content") || title;

  return { category, tags, title, description };
}

async function classifyTCGA(html: string): Promise<Omit<ClassifyResult, "source">> {
  const $ = cheerio.load(html);
  const title = $("title").text().trim() || "TCGA Data";
  const description = $('meta[name="description"]').attr("content") || title;

  const tags: string[] = [];
  const textBody = $("body").text().toLowerCase();
  let project = "Unknown Project";
  let dataCategory = "Unknown Type";

  const projects: [string, string[]][] = [
    ["BRCA", ["breast", "brca"]],
    ["LUAD", ["lung adenocarcinoma", "luad"]],
    ["LUSC", ["lung squamous", "lusc"]],
    ["COAD", ["colon", "coad"]],
    ["READ", ["rectal", "read"]],
    ["GBM", ["glioblastoma", "gbm"]],
    ["LGG", ["glioma", "lgg"]],
    ["HNSC", ["head and neck", "hnsc"]],
    ["KIRC", ["kidney", "kirc"]],
    ["PRAD", ["prostate", "prad"]],
    ["THCA", ["thyroid", "thca"]],
    ["LIHC", ["liver", "lihc"]],
    ["STAD", ["stomach", "stad"]],
    ["OV", ["ovarian", "ov"]],
    ["UCEC", ["endometrial", "ucec"]],
    ["BLCA", ["bladder", "blca"]],
    ["SKCM", ["melanoma", "skcm"]],
    ["PAAD", ["pancreatic", "paad"]],
    ["ESCA", ["esophageal", "esca"]],
    ["CESC", ["cervical", "cesc"]],
  ];

  for (const [code, keywords] of projects) {
    if (keywords.some((k) => textBody.includes(k))) {
      project = code;
      tags.push(code);
      break;
    }
  }

  if (textBody.includes("rna-seq") || textBody.includes("rna seq") || textBody.includes("transcriptome")) dataCategory = "Transcriptome";
  else if (textBody.includes("methylation")) dataCategory = "DNA Methylation";
  else if (textBody.includes("miRNA") || textBody.includes("mirna")) dataCategory = "miRNA-Seq";
  else if (textBody.includes("mutation") || textBody.includes("mutect") || textBody.includes("maf")) dataCategory = "Somatic Mutation";
  else if (textBody.includes("copy number") || textBody.includes("cnv")) dataCategory = "Copy Number";
  else if (textBody.includes("clinical")) dataCategory = "Clinical";
  else dataCategory = "Genomic";

  const category = `TCGA > ${project} > ${dataCategory}`;
  return { category, tags, title, description };
}

async function classifyGeneric(url: string, html: string): Promise<Omit<ClassifyResult, "source">> {
  const $ = cheerio.load(html);
  const title = $("title").text().trim();
  const description = $('meta[name="description"]').attr("content") || $('meta[property="og:description"]').attr("content") || "";
  const fullText = (title + " " + description + " " + $("body").text()).toLowerCase();

  const tags: string[] = [];
  const matchedCategories: string[] = [];

  for (const [category, keywords] of Object.entries(BIOMED_KEYWORDS)) {
    for (const kw of keywords) {
      if (fullText.includes(kw)) {
        matchedCategories.push(category);
        tags.push(kw.charAt(0).toUpperCase() + kw.slice(1));
        break;
      }
    }
  }

  const mainCategory = matchedCategories.length > 0 ? matchedCategories.slice(0, 2).join(" / ") : "未分类";
  const category = `其他 > ${mainCategory}`;
  const uniqueTags = Array.from(new Set(tags)).slice(0, 6);

  return { category, tags: uniqueTags, title, description };
}

export async function classifyURL(url: string): Promise<ClassifyResult> {
  const cached = await prisma.classifyCache.findUnique({ where: { url } });
  if (cached) {
    const age = Date.now() - new Date(cached.createdAt).getTime();
    if (age < 24 * 60 * 60 * 1000) {
      return JSON.parse(cached.result) as ClassifyResult;
    }
    await prisma.classifyCache.delete({ where: { url } });
  }

  const source = detectSource(url);
  let html: string;
  try {
    html = await fetchWithRetry(url);
  } catch {
    return { source, category: `${source} > 未分类`, tags: [], title: url, description: "" };
  }

  let result: Omit<ClassifyResult, "source">;
  if (source === "GEO") {
    result = await classifyGEO(html);
  } else if (source === "TCGA") {
    result = await classifyTCGA(html);
  } else {
    result = await classifyGeneric(url, html);
  }

  const final: ClassifyResult = { source, ...result };

  await prisma.classifyCache.create({
    data: { url, result: JSON.stringify(final) },
  });

  return final;
}

export async function syncCategory(source: string, categoryPath: string): Promise<void> {
  const parts = categoryPath.split(" > ").map((p) => p.trim());
  let parentId: string | null = null;

  for (const name of parts) {
    // eslint-disable-next-line prefer-const
    let row: { id: string; count: number } | null;
    row = await prisma.category.findFirst({
      where: { name, parentId, source },
    }) as { id: string; count: number } | null;
    if (!row) {
      row = await prisma.category.create({
        data: { name, parentId, source, count: 1 },
      });
    } else {
      await prisma.category.update({
        where: { id: row.id },
        data: { count: row.count + 1 },
      });
    }
    parentId = row.id;
  }
}
// Pakai: node pasang-glass.mjs <file1.tsx> <file2.tsx> ...
import { readFileSync, writeFileSync } from "node:fs";

for (const file of process.argv.slice(2)) {
  let s = readFileSync(file, "utf8");
  if (s.includes("GlassPage") || !s.includes("<main")) {
    console.log("Dilewati:", file);
    continue;
  }
  let pakaiCard = false;
  s = s.replace(/import \{([^}]*)\} from "\.\.\/\.\.\/components\/UI";\r?\n/, (_, isi) => {
    const nama = isi.split(",").map((x) => x.trim()).filter(Boolean);
    pakaiCard = nama.includes("Card");
    const sisa = nama.filter((x) => x !== "Card");
    return sisa.length ? `import { ${sisa.join(", ")} } from "../../components/UI";\n` : "";
  });
  const impor = `import { ${pakaiCard ? "Card, " : ""}GlassPage } from "../../components/GlassPage";\n`;
  s = impor + s
    .replace(/<main\b([^>]*)>/g, (_, attr) => `<GlassPage${attr.replace(/\s*style=\{\{[^}]*\}\}/, "")}>`)
    .replace(/<\/main>/g, "</GlassPage>");
  writeFileSync(file, s);
  console.log("Diubah:", file);
}
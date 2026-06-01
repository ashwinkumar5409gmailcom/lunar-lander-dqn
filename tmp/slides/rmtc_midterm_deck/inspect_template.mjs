import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const input = "/Users/ashwinsathishkumar/Downloads/RMTC_MidTermPreseantation_Template.pptx";
const presentation = await PresentationFile.importPptx(await FileBlob.load(input));

for (let i = 0; i < presentation.slides.count; i += 1) {
  const slide = presentation.slides.getItem(i);
  console.log(`SLIDE ${i + 1}`);
  console.log(`shapeCount=${slide.shapes?.items?.length ?? 0}`);
  console.log(`tableCount=${slide.tables?.items?.length ?? 0}`);
  console.log(`imageCount=${slide.images?.items?.length ?? 0}`);
  for (const shape of slide.shapes?.items ?? []) {
    const txt = String(shape.text ?? "").replace(/\s+/g, " ").trim();
    const pos = shape.position || {};
    console.log(
      JSON.stringify({
        id: shape.id,
        geometry: shape.geometry,
        text: txt.slice(0, 220),
        position: pos,
      }),
    );
  }
  for (const [idx, table] of (slide.tables?.items ?? []).entries()) {
    const cells = [];
    const rows = table.rows?.count ?? 0;
    const cols = table.columns?.count ?? 0;
    for (let r = 0; r < rows; r += 1) {
      const row = [];
      for (let c = 0; c < cols; c += 1) {
        row.push(String(table.getCell(r, c)?.value ?? "").replace(/\s+/g, " ").trim());
      }
      cells.push(row);
    }
    console.log(JSON.stringify({ tableIndex: idx, rows, cols, cells }));
  }
  for (const [idx, image] of (slide.images?.items ?? []).entries()) {
    console.log(JSON.stringify({ imageIndex: idx, position: image.position || {} }));
  }
  console.log("");
}

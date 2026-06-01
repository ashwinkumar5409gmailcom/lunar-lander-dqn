import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const input = "/Users/ashwinsathishkumar/Downloads/RMTC_MidTermPreseantation_Template.pptx";
const outDir = "/Users/ashwinsathishkumar/Documents/RAG_Medical_Chatbot/Portfolio/My Portfolio/Namma Atti/Freelancing Website/Marketing agency/Mtech/AyurÉlan/Lunar Lander with Deep Q-Network (DQN)/tmp/slides/rmtc_midterm_deck/template_renders";

await fs.mkdir(outDir, { recursive: true });
const presentation = await PresentationFile.importPptx(await FileBlob.load(input));

for (const index of [0, 5, 8, 11, 13]) {
  const slide = presentation.slides.getItem(index);
  const result = await presentation.export({ slide, format: "png", scale: 1 });
  const outPath = path.join(outDir, `slide-${index + 1}.png`);
  let bytes;
  if (typeof result.arrayBuffer === "function") {
    bytes = await result.arrayBuffer();
  } else {
    bytes = result.buffer || result.data || result.blob || result.bytes;
  }
  await fs.writeFile(outPath, Buffer.from(bytes));
  console.log(outPath);
}

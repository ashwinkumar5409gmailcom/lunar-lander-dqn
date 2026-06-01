import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, PresentationFile } from "@oai/artifact-tool";

const INPUT_PPTX = "/Users/ashwinsathishkumar/Downloads/RMTC_MidTermPreseantation_Template.pptx";
const OUT_DIR =
  "/Users/ashwinsathishkumar/Documents/RAG_Medical_Chatbot/Portfolio/My Portfolio/Namma Atti/Freelancing Website/Marketing agency/Mtech/AyurÉlan/Lunar Lander with Deep Q-Network (DQN)/outputs/rmtc_midterm_presentation";
const OUT_PPTX = path.join(OUT_DIR, "RMTC_Midterm_Presentation_Ashwin_S.pptx");
const PREVIEW_DIR =
  "/Users/ashwinsathishkumar/Documents/RAG_Medical_Chatbot/Portfolio/My Portfolio/Namma Atti/Freelancing Website/Marketing agency/Mtech/AyurÉlan/Lunar Lander with Deep Q-Network (DQN)/tmp/slides/rmtc_midterm_deck/final_previews";

const COLORS = {
  black: "#111111",
  white: "#FFFFFF",
  gray: "#666666",
  blue: "#4A78B7",
  green: "#5A8F2D",
  orange: "#D68B00",
  red: "#C5534A",
  purple: "#7B67A6",
};

function getShape(slide, id) {
  return slide.shapes.items.find((shape) => String(shape.id) === String(id));
}

function setText(shape, text, opts = {}) {
  shape.text = text;
  if (opts.fontSize) shape.text.fontSize = opts.fontSize;
  if (opts.bold !== undefined) shape.text.bold = opts.bold;
  if (opts.typeface) shape.text.typeface = opts.typeface;
  if (opts.color) shape.text.color = opts.color;
  if (opts.alignment) shape.text.alignment = opts.alignment;
  if (opts.verticalAlignment) shape.text.verticalAlignment = opts.verticalAlignment;
  if (opts.autoFit) shape.text.autoFit = opts.autoFit;
}

function addBox(slide, left, top, width, height, text = "", opts = {}) {
  const shape = slide.shapes.add({
    geometry: "rect",
    position: { left, top, width, height },
    fill: opts.fill ?? "#FFFFFF",
    line: { style: "solid", fill: opts.line ?? "#FFFFFF", width: opts.lineWidth ?? 0 },
  });
  if (text) {
    shape.text = text;
    shape.text.fontSize = opts.fontSize ?? 18;
    shape.text.typeface = opts.typeface ?? "Arial";
    shape.text.color = opts.color ?? COLORS.black;
    shape.text.bold = Boolean(opts.bold);
    shape.text.alignment = opts.alignment ?? "left";
    shape.text.verticalAlignment = opts.verticalAlignment ?? "middle";
    shape.text.insets = opts.insets ?? { left: 8, right: 8, top: 6, bottom: 6 };
    if (opts.autoFit) shape.text.autoFit = opts.autoFit;
  }
  return shape;
}

function addLine(slide, x1, y1, x2, y2, color = COLORS.black, width = 1) {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  const rectWidth = Math.max(Math.abs(x2 - x1), width);
  const rectHeight = Math.max(Math.abs(y2 - y1), width);
  slide.shapes.add({
    geometry: "rect",
    position: { left, top, width: rectWidth, height: rectHeight },
    fill: color,
    line: { style: "solid", fill: color, width: 0 },
  });
}

function addArrow(slide, x1, y1, x2, y2, color = COLORS.blue) {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2) - 12;
  slide.shapes.add({
    geometry: "rightArrow",
    position: { left, top, width: Math.max(Math.abs(x2 - x1), 36), height: 24 },
    fill: color,
    line: { style: "solid", fill: color, width: 0 },
  });
}

function fillSimpleSlide(slide, bodyText, fontSize = 24) {
  setText(getShape(slide, 2), bodyText, {
    fontSize,
    typeface: "Arial",
    color: COLORS.black,
    autoFit: "shrinkText",
  });
}

function buildLiteratureTable(slide) {
  addBox(slide, 8, 108, 1224, 515, "", { fill: COLORS.white, line: COLORS.white });
  const cols = [10, 123, 320, 645, 1036, 1230];
  const top = 111;
  const bottom = 621;
  const rowHeights = [50, 76, 76, 76, 76, 78, 78];
  const rows = [top];
  for (const h of rowHeights) rows.push(rows[rows.length - 1] + h);

  addBox(slide, cols[0], top, cols[cols.length - 1] - cols[0], bottom - top, "", {
    fill: COLORS.white,
    line: COLORS.black,
    lineWidth: 1,
  });
  for (let i = 1; i < cols.length - 1; i += 1) addLine(slide, cols[i], top, cols[i], bottom, COLORS.black, 1);
  for (let i = 1; i < rows.length - 1; i += 1) addLine(slide, cols[0], rows[i], cols[cols.length - 1], rows[i], COLORS.black, 1);

  const headers = ["REF", "TITLE", "APPROACH", "REMARKS", "FUTURE SCOPE"];
  for (let i = 0; i < headers.length; i += 1) {
    addBox(slide, cols[i] + 4, top + 4, cols[i + 1] - cols[i] - 8, 40, headers[i], {
      fill: COLORS.white,
      line: COLORS.white,
      fontSize: 13,
      bold: true,
      typeface: "Times New Roman",
      insets: { left: 4, right: 4, top: 2, bottom: 2 },
    });
  }

  const papers = [
    [
      "Jardine et al.\n(2006) [1]",
      "Review on machinery diagnostics and prognostics for CBM",
      "Condition monitoring indicators and diagnostic/prognostic review",
      "Foundational work but relies on expert-driven thresholds",
      "Adaptive data-driven maintenance pipelines",
    ],
    [
      "Randall\n(2011) [2]",
      "Vibration-Based Condition Monitoring",
      "Frequency-domain bearing and gear analysis",
      "Physically interpretable but feature engineering heavy",
      "Automate feature discovery under varying loads",
    ],
    [
      "Widodo &\nYang\n(2007) [4]",
      "SVM in machine condition monitoring and fault diagnosis",
      "Feature-based nonlinear classification",
      "Strong baseline; needs labelled fault features",
      "Hybrid learning for rare-fault scalability",
    ],
    [
      "Lei et al.\n(2018) [5]",
      "Machinery health prognostics: systematic review",
      "Pipeline from acquisition to RUL prediction",
      "Shows prognostics must go beyond classification",
      "End-to-end validated RUL frameworks",
    ],
    [
      "Zhang et al.\n(2017) [6]",
      "Deep learning model for fault diagnosis",
      "Noise-robust deep sequence learning",
      "Learns complex patterns but is less explainable",
      "Add explainability and calibration",
    ],
    [
      "Tao et al.\n(2019) [7]",
      "Digital twin in industry: state-of-the-art",
      "Digital twin enabled simulation and decision support",
      "Promising for PdM but deployment validation is limited",
      "Validate twins with real industrial assets",
    ],
  ];

  for (let r = 0; r < papers.length; r += 1) {
    const y = rows[r + 1];
    const h = rows[r + 2] - rows[r + 1];
    for (let c = 0; c < papers[r].length; c += 1) {
      addBox(slide, cols[c] + 3, y + 2, cols[c + 1] - cols[c] - 6, h - 4, papers[r][c], {
        fill: COLORS.white,
        line: COLORS.white,
        fontSize: c === 0 ? 10 : 11,
        typeface: "Arial",
        alignment: c === 0 ? "center" : "left",
        verticalAlignment: "middle",
        autoFit: "shrinkText",
        insets: { left: 4, right: 4, top: 3, bottom: 3 },
      });
    }
  }
}

function buildMethodologyDiagram(slide) {
  addBox(slide, 98, 112, 1095, 500, "", { fill: COLORS.white, line: COLORS.white });

  const input1 = addBox(slide, 118, 250, 170, 82, "Digital Twin\nSimulation", {
    fill: "#E6F0D3",
    line: COLORS.green,
    lineWidth: 2,
    fontSize: 22,
    bold: true,
    alignment: "center",
  });
  const input2 = addBox(slide, 118, 370, 170, 82, "NASA C-MAPSS\nValidation", {
    fill: "#E7EEF9",
    line: COLORS.blue,
    lineWidth: 2,
    fontSize: 22,
    bold: true,
    alignment: "center",
  });
  const prep = addBox(slide, 350, 305, 205, 95, "Data Preparation\n\nSensor synchronization,\nwindowing, normalization", {
    fill: "#5F8CC4",
    line: "#4B76AB",
    lineWidth: 2,
    color: COLORS.white,
    fontSize: 18,
    bold: true,
    alignment: "center",
    autoFit: "shrinkText",
  });
  const feature = addBox(slide, 617, 305, 210, 95, "Feature + Sequence\nEngineering\n\nRMS, FFT, statistics,\nsliding windows", {
    fill: "#8E66B3",
    line: "#6F4F90",
    lineWidth: 2,
    color: COLORS.white,
    fontSize: 18,
    bold: true,
    alignment: "center",
    autoFit: "shrinkText",
  });
  const model = addBox(slide, 887, 305, 175, 95, "Modeling\n\nRandom Forest\nLSTM\nHybrid", {
    fill: "#D85D55",
    line: "#B64842",
    lineWidth: 2,
    color: COLORS.white,
    fontSize: 18,
    bold: true,
    alignment: "center",
    autoFit: "shrinkText",
  });
  const output = addBox(slide, 1098, 305, 90, 95, "Outputs", {
    fill: "#6D5C9A",
    line: "#594C80",
    lineWidth: 2,
    color: COLORS.white,
    fontSize: 22,
    bold: true,
    alignment: "center",
  });

  addArrow(slide, 288, 291, 350, 345, COLORS.green);
  addArrow(slide, 288, 411, 350, 360, COLORS.blue);
  addArrow(slide, 555, 352, 617, 352, COLORS.orange);
  addArrow(slide, 827, 352, 887, 352, COLORS.red);
  addArrow(slide, 1062, 352, 1098, 352, COLORS.purple);

  addBox(slide, 335, 205, 260, 48, "Multi-sensor inputs: vibration, current, temperature, speed", {
    fill: COLORS.white,
    line: COLORS.white,
    fontSize: 17,
    typeface: "Arial",
    alignment: "center",
  });
  addBox(slide, 886, 214, 250, 52, "Fault class | confidence | RUL | recommendation", {
    fill: COLORS.white,
    line: COLORS.white,
    fontSize: 17,
    typeface: "Arial",
    alignment: "center",
  });

  setText(getShape(slide, 7), "Fig 1: Digital twin driven predictive maintenance workflow", {
    fontSize: 18,
    typeface: "Arial",
    bold: true,
    alignment: "center",
  });

  void input1;
  void input2;
  void prep;
  void feature;
  void model;
  void output;
}

function buildTimeline(slide) {
  addBox(slide, 12, 130, 1218, 528, "", { fill: COLORS.white, line: COLORS.white });
  const cols = [14, 113, 491, 603, 710, 785, 857, 928, 997, 1066, 1129, 1230];
  const top = 132;
  const bottom = 657;
  const rowHeights = [28, 30, 40, 40, 40, 72, 40, 72, 72, 51];
  const rows = [top];
  for (const h of rowHeights) rows.push(rows[rows.length - 1] + h);

  addBox(slide, cols[0], top, cols[cols.length - 1] - cols[0], bottom - top, "", {
    fill: COLORS.white,
    line: COLORS.black,
    lineWidth: 1,
  });
  for (let i = 1; i < cols.length - 1; i += 1) addLine(slide, cols[i], top, cols[i], bottom, COLORS.black, 1);
  for (let i = 1; i < rows.length - 1; i += 1) addLine(slide, cols[0], rows[i], cols[cols.length - 1], rows[i], COLORS.black, 1);

  addBox(slide, 18, 136, 90, 46, "Sl. No.", { fill: COLORS.white, line: COLORS.white, fontSize: 19, typeface: "Arial", alignment: "center" });
  addBox(slide, 118, 136, 360, 46, "Task", { fill: COLORS.white, line: COLORS.white, fontSize: 19, typeface: "Arial", alignment: "center" });
  addBox(slide, 510, 138, 190, 22, "March", { fill: COLORS.white, line: COLORS.white, fontSize: 17, typeface: "Arial", alignment: "center" });
  addBox(slide, 733, 138, 178, 22, "April", { fill: COLORS.white, line: COLORS.white, fontSize: 17, typeface: "Arial", alignment: "center" });
  addBox(slide, 960, 138, 170, 22, "May", { fill: COLORS.white, line: COLORS.white, fontSize: 17, typeface: "Arial", alignment: "center" });
  addBox(slide, 1135, 138, 85, 22, "June", { fill: COLORS.white, line: COLORS.white, fontSize: 17, typeface: "Arial", alignment: "center" });

  const subheads = ["10-20", "20-31", "1-10", "11-20", "21-30", "1-10", "11-20", "21-31", "1-15"];
  for (let i = 0; i < subheads.length; i += 1) {
    addBox(slide, cols[i + 2] + 2, 162, cols[i + 3] - cols[i + 2] - 4, 26, subheads[i], {
      fill: COLORS.white,
      line: COLORS.white,
      fontSize: 11,
      typeface: "Arial",
      alignment: "center",
    });
  }

  const tasks = [
    ["1", "Problem Analysis", [1]],
    ["2", "Literature Review", [1, 2]],
    ["3", "Digital Twin Modeling", [2, 3]],
    ["4", "Dataset Preparation", [3, 4]],
    ["5", "Model Development", [4, 5, 6]],
    ["6", "Validation & Result Analysis", [6, 7]],
    ["7", "Paper Writing", [7, 8]],
    ["8", "Presentation Preparation", [8, 9]],
  ];

  for (let i = 0; i < tasks.length; i += 1) {
    const y = rows[i + 2];
    const h = rows[i + 3] - rows[i + 2];
    addBox(slide, 18, y + 2, 86, h - 4, tasks[i][0], {
      fill: COLORS.white,
      line: COLORS.white,
      fontSize: 18,
      typeface: "Arial",
      alignment: "right",
    });
    addBox(slide, 118, y + 2, 365, h - 4, tasks[i][1], {
      fill: COLORS.white,
      line: COLORS.white,
      fontSize: 17,
      typeface: "Arial",
      autoFit: "shrinkText",
    });
    const activeCols = tasks[i][2];
    for (const colIndex of activeCols) {
      const cx = cols[colIndex + 1];
      const cw = cols[colIndex + 2] - cols[colIndex + 1];
      addBox(slide, cx + 6, y + 2, cw - 12, h - 4, "√", {
        fill: COLORS.white,
        line: COLORS.white,
        fontSize: 24,
        typeface: "Arial",
        alignment: "center",
      });
    }
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.mkdir(PREVIEW_DIR, { recursive: true });

  const presentation = await PresentationFile.importPptx(await FileBlob.load(INPUT_PPTX));

  const slide1 = presentation.slides.getItem(0);
  const slide2 = presentation.slides.getItem(1);
  const slide3 = presentation.slides.getItem(2);
  const slide4 = presentation.slides.getItem(3);
  const slide5 = presentation.slides.getItem(4);
  const slide6 = presentation.slides.getItem(5);
  const slide7 = presentation.slides.getItem(6);
  const slide8 = presentation.slides.getItem(7);
  const slide9 = presentation.slides.getItem(8);
  const slide10 = presentation.slides.getItem(9);
  const slide11 = presentation.slides.getItem(10);
  const slide12 = presentation.slides.getItem(11);
  const slide13 = presentation.slides.getItem(12);

  setText(getShape(slide1, 2), "Abstract presentation on\nDigital Twin Driven Predictive Maintenance Framework\nfor Mechatronic Systems", {
    fontSize: 28,
    typeface: "Arial",
    alignment: "center",
    autoFit: "shrinkText",
  });
  setText(getShape(slide1, 4), "by\nAshwin S\nRegd. No: 251580840008\nComputer Science and Engineering", {
    fontSize: 23,
    typeface: "Arial",
    alignment: "center",
    autoFit: "shrinkText",
  });
  setText(getShape(slide1, 6), "Under the supervision of\nDr. Shilpa Ankalaki\nand\nIndustry Expert: Not specified in source document", {
    fontSize: 22,
    typeface: "Arial",
    alignment: "center",
    autoFit: "shrinkText",
  });

  fillSimpleSlide(
    slide2,
    "Introduction\nMotivation\nApplications\nLiterature Review\nResearch Gaps\nProblem Statement and Objectives\nProposed Methodology\nResearch Outcomes\nTimeline\nReferences",
    24,
  );
  fillSimpleSlide(
    slide3,
    "• Mechatronic systems combine mechanical, electrical, sensing, control, and software layers in modern industry.\n• Predictive maintenance uses operational sensor data to detect degradation before severe failure.\n• A digital twin enables controlled fault simulation when real run-to-failure data is scarce or unsafe to collect.",
    24,
  );
  fillSimpleSlide(
    slide4,
    "• Unplanned failures in motors, bearings, and actuators lead to downtime, maintenance cost, and safety risk.\n• Real labelled fault data is limited, so simulation-based fault injection is valuable.\n• Industry needs both fault diagnosis and remaining useful life estimation for maintenance planning.\n• Explainable AI is necessary so engineers can trust model-driven decisions.",
    23,
  );
  fillSimpleSlide(
    slide5,
    "• Smart manufacturing and industrial automation assets such as motors, bearings, conveyors, and robotic drives.\n• Railway traction, renewable energy equipment, and other sensor-rich mechatronic systems.\n• Condition-based maintenance dashboards that report fault class, confidence, and RUL.\n• Digital-twin assisted testing before deployment on physical industrial hardware.",
    23,
  );
  buildLiteratureTable(slide6);
  fillSimpleSlide(
    slide7,
    "• Traditional threshold and vibration-only methods are not adaptive enough for variable operating conditions.\n• Feature-based machine learning depends on handcrafted indicators and well-labelled rare-fault data.\n• Deep learning improves temporal modelling but requires validation and interpretability support.\n• Many studies report strong controlled results without clearly addressing sim-to-real generalization.",
    23,
  );
  fillSimpleSlide(
    slide8,
    "Problem Statement\nCurrent predictive maintenance pipelines for mechatronic systems struggle with scarce failure data, limited real-world validation, and weak interpretability.\nA more reliable framework should combine controlled digital twin simulation with benchmark degradation validation for both fault diagnosis and RUL prediction.\n\nObjectives\n• Model a motor-bearing-load mechatronic system under healthy and faulty conditions.\n• Generate synchronized multi-sensor data and extract statistical and spectral features.\n• Train Random Forest, LSTM, and hybrid models for fault classification and RUL estimation.\n• Validate on NASA C-MAPSS and produce explainable maintenance recommendations.",
    21,
  );
  buildMethodologyDiagram(slide9);
  fillSimpleSlide(
    slide10,
    "• Simulate healthy, bearing wear, misalignment, and overload conditions in the digital twin.\n• Acquire vibration, motor current, temperature, and rotational speed signals.\n• Apply filtering, segmentation, normalization, and sliding-window generation.\n• Extract mean, RMS, variance, skewness, kurtosis, FFT energy, and peak frequency.\n• Train Random Forest as an interpretable baseline for classification.\n• Train LSTM on sequential degradation windows for temporal learning.\n• Use NASA C-MAPSS for benchmark RUL validation and sim-to-real comparison.\n• Output health state, confidence score, severity estimate, RUL range, and maintenance action.",
    20,
  );
  fillSimpleSlide(
    slide11,
    "• A controlled multi-sensor dataset is generated for healthy, bearing wear, misalignment, and overload classes.\n• The hybrid model gives the best simulated fault-classification performance at 97.3% accuracy.\n• NASA C-MAPSS evaluation provides a more realistic benchmark for RUL prediction and exposes the generalization gap.\n• Random Forest feature importance and SHAP improve interpretability for maintenance engineers.\n• The framework produces actionable outputs: fault class, confidence, RUL estimate, and recommendation.\n• The work provides a base for future real-time IoT integration and transfer-learning based calibration.",
    22,
  );
  buildTimeline(slide12);
  setText(
    getShape(slide13, 2),
    "[1] Jardine, Lin, and Banjevic. A review on machinery diagnostics and prognostics implementing condition-based maintenance. MSSP, 2006.\n[2] Randall. Vibration-Based Condition Monitoring. Wiley, 2011.\n[3] Mobley. An Introduction to Predictive Maintenance. Elsevier, 2002.\n[4] Widodo and Yang. Support vector machine in machine condition monitoring and fault diagnosis. MSSP, 2007.\n[5] Lei et al. Machinery health prognostics: A systematic review from data acquisition to remaining useful life prediction. MSSP, 2018.\n[6] Zhang et al. A new deep learning model for fault diagnosis with good anti-noise ability. Neurocomputing, 2017.\n[7] Tao et al. Digital twin in industry: State-of-the-art. IEEE TII, 2019.\n[8] Ashwin S. Digital Twin Driven Predictive Maintenance Framework for Mechatronic Systems. Project Report, MIT Bengaluru, 2026.",
    {
      fontSize: 16,
      typeface: "Arial",
      autoFit: "shrinkText",
    },
  );

  const pptx = await PresentationFile.exportPptx(presentation);
  await pptx.save(OUT_PPTX);
  console.log(OUT_PPTX);
}
try {
  await main();
} catch (error) {
  console.error("BUILD_ERROR");
  console.error(error?.stack || String(error));
  process.exit(1);
}

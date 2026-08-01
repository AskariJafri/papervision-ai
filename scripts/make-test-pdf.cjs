// Generates a small academic-style PDF to exercise the parser end-to-end.
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

const out = path.join(__dirname, "..", "public", "sample-paper.pdf");
fs.mkdirSync(path.dirname(out), { recursive: true });

const doc = new PDFDocument({ margin: 64 });
doc.pipe(fs.createWriteStream(out));

doc.fontSize(20).text("Attention and Gradient Descent: A Tiny Primer", { align: "center" });
doc.moveDown();

doc.fontSize(14).text("1  Introduction");
doc.fontSize(11).text(
  "This short note reviews two ideas at the heart of modern machine learning: the attention mechanism and gradient-based optimization. We keep the math minimal and the intuition front and center."
);
doc.moveDown();

doc.fontSize(14).text("2  Linear Models");
doc.fontSize(11).text("A linear model predicts an output from an input with a slope and an intercept:");
doc.moveDown(0.3);
doc.fontSize(13).text("y = m x + b", { align: "center" });
doc.moveDown(0.3);
doc.fontSize(11).text("Training adjusts the parameters to reduce a loss measured over the data.");
doc.moveDown();

doc.fontSize(14).text("3  Attention");
doc.fontSize(11).text("Scaled dot-product attention turns query-key scores into a probability distribution:");
doc.moveDown(0.3);
doc.fontSize(13).text("A = softmax( Q K^T / sqrt(d) ) V", { align: "center" });
doc.moveDown(0.3);
doc.fontSize(11).text("Each token decides how much to attend to every other token.");
doc.moveDown();

doc.fontSize(14).text("4  Optimization");
doc.fontSize(11).text("Gradient descent steps the parameters downhill along the negative gradient:");
doc.moveDown(0.3);
doc.fontSize(13).text("w = w - r * g(w)", { align: "center" });
doc.moveDown(0.3);
doc.fontSize(11).text("The learning rate controls how large each step is.");
doc.moveDown();

doc.fontSize(14).text("References");
doc.fontSize(10).text("[1] Vaswani et al. Attention Is All You Need. 2017.");
doc.fontSize(10).text("[2] Robbins and Monro. A Stochastic Approximation Method. 1951.");

doc.end();
console.log("wrote", out);

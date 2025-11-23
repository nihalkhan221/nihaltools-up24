import React, { useState, useRef } from "react";
// HindiTools – by NIHAL SHAIKH

export default function HindiTools() {
  const ownerName = "NIHAL SHAIKH";

  const [active, setActive] = useState("translate");

  // Translate
  const [hindiText, setHindiText] = useState("");
  const [englishText, setEnglishText] = useState("");
  const [translating, setTranslating] = useState(false);
  const libreEndpointRef = useRef("https://libretranslate.com/translate");

  // Text → PDF
  const [pdfText, setPdfText] = useState("");

  // Photo → PDF
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  async function handleTranslate() {
    if (!hindiText.trim()) return;
    setTranslating(true);
    try {
      const resp = await fetch(libreEndpointRef.current, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: hindiText,
          source: "hi",
          target: "en",
          format: "text",
        }),
      });

      const data = await resp.json();
      setEnglishText(data.translatedText || "(translation failed)");
    } catch (e) {
      console.error(e);
      setEnglishText("Translation error — try another endpoint.");
    } finally {
      setTranslating(false);
    }
  }

  function downloadTextAsPDF() {
    const { jsPDF } = require("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const margin = 40;
    const usableWidth = doc.internal.pageSize.getWidth() - margin * 2;
    const lines = doc.splitTextToSize(pdfText || " ", usableWidth);
    doc.text(lines, margin, 60);
    doc.save(`NIHAL_SHAIKH_text_to_pdf.pdf`);
  }

  function handleImageChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setImageFile(f);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(f);
  }

  async function downloadImageAsPDF() {
    if (!imagePreview) return;
    const { jsPDF } = require("jspdf");

    const img = new Image();
    img.src = imagePreview;
    await new Promise((res) => (img.onload = res));

    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();

    const margin = 20;
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;

    let imgW = img.width;
    let imgH = img.height;
    const ratio = Math.min(maxW / imgW, maxH / imgH, 1);
    imgW *= ratio;
    imgH *= ratio;

    const x = (pageW - imgW) / 2;
    const y = (pageH - imgH) / 2;

    pdf.addImage(imagePreview, "JPEG", x, y, imgW, imgH);
    pdf.save(`NIHAL_SHAIKH_photo_to_pdf.pdf`);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-6">
        <h1 className="text-2xl font-semibold mb-4">
          nihaltools/up24 — by {ownerName}
        </h1>

        <nav className="flex gap-2 mb-6">
          <button
            onClick={() => setActive("translate")}
            className={`px-4 py-2 rounded-lg ${
              active === "translate"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100"
            }`}
          >
            Hindi → English
          </button>

          <button
            onClick={() => setActive("textpdf")}
            className={`px-4 py-2 rounded-lg ${
              active === "textpdf"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100"
            }`}
          >
            Text → PDF
          </button>

          <button
            onClick={() => setActive("photopdf")}
            className={`px-4 py-2 rounded-lg ${
              active === "photopdf"
                ? "bg-indigo-600 text-white"
                : "bg-gray-100"
            }`}
          >
            Photo → PDF
          </button>
        </nav>

        {active === "translate" && (
          <section>
            <label className="block text-sm mb-2">
              API Endpoint (agar block ho to change kare):
            </label>

            <input
              defaultValue={libreEndpointRef.current}
              onChange={(e) => (libreEndpointRef.current = e.target.value)}
              className="w-full mb-4 px-3 py-2 border rounded"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Hindi Text</label>
                <textarea
                  value={hindiText}
                  onChange={(e) => setHindiText(e.target.value)}
                  rows={8}
                  className="w-full p-3 border rounded"
                />

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={handleTranslate}
                    className="px-4 py-2 bg-indigo-600 text-white rounded"
                  >
                    {translating ? "Translating..." : "Translate"}
                  </button>
                  <button
                    onClick={() => {
                      setHindiText("");
                      setEnglishText("");
                    }}
                    className="px-4 py-2 bg-gray-200 rounded"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1">English Result</label>
                <textarea
                  value={englishText}
                  readOnly
                  rows={8}
                  className="w-full p-3 border rounded bg-gray-50"
                />

                <div className="text-xs mt-2 text-gray-500">
                  Note: Agar CORS error aaye to endpoint change kare.
                </div>
              </div>
            </div>
          </section>
        )}

        {active === "textpdf" && (
          <section>
            <label className="block text-sm mb-2">Text jise PDF banana hai:</label>
            <textarea
              value={pdfText}
              onChange={(e) => setPdfText(e.target.value)}
              rows={12}
              className="w-full p-3 border rounded"
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={downloadTextAsPDF}
                className="px-4 py-2 bg-green-600 text-white rounded"
              >
                Download PDF
              </button>
              <button
                onClick={() => setPdfText("")}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Clear
              </button>
            </div>
          </section>
        )}

        {active === "photopdf" && (
          <section>
            <label className="block text-sm mb-2">Choose Photo</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />

            {imagePreview && (
              <div className="mt-3">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-64 border rounded"
                />
              </div>
            )}

            <button
              onClick={downloadImageAsPDF}
              className="px-4 py-2 bg-green-600 text-white rounded mt-3"
            >
              Download Photo as PDF
            </button>
          </section>
        )}

        <footer className="text-sm text-gray-600 mt-6">
          © 2025 {ownerName} — All tools built for you.
        </footer>
      </div>
    </div>
  );
}
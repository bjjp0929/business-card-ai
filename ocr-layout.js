export function getOcrLayout(data) {
  const blocks = data.blocks || [];
  const lines = blocks.length
    ? blocks.flatMap((block, index) => (block.paragraphs || []).flatMap(paragraph =>
        (paragraph.lines || []).map(line => ({line, block:index+1, blockBox:block.bbox}))))
    : (data.lines || []).map(line => ({line,block:0}));

  return lines.filter(({line}) => line.text?.trim()).map(({line,block,blockBox}) => ({
    text: line.text.trim(),
    confidence: line.confidence ?? null,
    box: line.bbox ? {...line.bbox} : null,
    block,
    blockBox: blockBox ? {...blockBox} : null
  }));
}

export function preferCorrectedOcr(original, corrected) {
  const characters = text => Array.from((text || "").replace(/\s/gu,"")).length;
  if (!characters(corrected.text)) return false;
  if (!characters(original.text)) return true;
  // Reject corrections which drop a substantial part of the card. Reward coverage as well as confidence.
  const before=characters(original.text);
  const after=characters(corrected.text);
  return after >= before*.82 &&
    (corrected.confidence || 0)*Math.sqrt(after) > (original.confidence || 0)*Math.sqrt(before);
}

const reviewFields = ["name", "company", "department", "title", "email", "mobile", "phone", "fax"];
const compact = value => value.normalize("NFKC").replace(/\s/gu,"");

export function reviewPhotoFields(selected, other, layout) {
  return reviewFields.filter(field => {
    const value = selected[field] || "";
    const alternate = other[field] || "";
    if (compact(value) !== compact(alternate)) return true;
    if (!value || !layout.length) return false;
    const candidates = value.split(" / ").map(compact);
    return candidates.some(candidate => !layout.some(line =>
      line.confidence >= 70 && compact(line.text).includes(candidate)));
  });
}

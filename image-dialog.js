import { validCorners } from "./ocr-image.js?v=5.3.0";

export function createImageDialog(t) {
  const dialog = document.getElementById("imageDialog");
  const photo = document.getElementById("correctionPhoto");
  const marker = document.getElementById("cornerMarkers");
  const rotation = document.getElementById("photoRotation");
  const contrast = document.getElementById("photoContrast");
  const sparse = document.getElementById("photoSparse");
  const error = document.getElementById("cornerError");
  const count = document.getElementById("cornerCount");
  let url, corners, saveOptions;

  function render() {
    marker.replaceChildren();
    corners.forEach(([x,y],i) => {
      const point = document.createElement("span");
      point.style.left = `${x*100}%`;
      point.style.top = `${y*100}%`;
      point.textContent = String(i+1);
      marker.append(point);
    });
    count.textContent = `${corners.length}/4`;
    error.textContent = "";
  }

  photo.addEventListener("click", event => {
    if (corners.length===4) corners=[];
    const bounds=photo.getBoundingClientRect();
    const clamp = n => Math.min(1,Math.max(0,n));
    corners.push([clamp((event.clientX-bounds.left)/bounds.width),clamp((event.clientY-bounds.top)/bounds.height)]);
    render();
  });
  document.getElementById("resetCorners").addEventListener("click", () => {
    corners=[];
    render();
  });
  document.getElementById("savePhotoOptions").addEventListener("click", () => {
    if (corners.length && !validCorners(corners)) {
      error.textContent = t("invalidCorners");
      return;
    }
    saveOptions({rotation:Number(rotation.value), contrast:contrast.checked, sparse:sparse.checked, corners});
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (url) URL.revokeObjectURL(url);
    photo.removeAttribute("src");
    url = undefined;
    saveOptions = undefined;
  });

  return (file, options, onSave) => {
    corners = [...(options?.corners || [])];
    rotation.value = String(options?.rotation || 0);
    contrast.checked = Boolean(options?.contrast);
    sparse.checked = Boolean(options?.sparse);
    saveOptions = onSave;
    url = URL.createObjectURL(file);
    photo.src = url;
    render();
    dialog.showModal();
  };
}

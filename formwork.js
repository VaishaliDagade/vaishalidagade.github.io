const viewer = document.querySelector(".tw-viewer");
const images = [...document.querySelectorAll(".tw-image")];
const pair = images.filter(link => link.closest(".tw-pair"));

if (viewer?.showModal) {
  const frame = viewer.querySelector(".zoom-frame");
  const fullImage = frame.querySelector("img");
  const title = viewer.querySelector("#tw-enlarged-title");
  const toggle = viewer.querySelector(".tw-switch");
  const zoomIn = viewer.querySelector('[data-zoom="in"]');
  const zoomOut = viewer.querySelector('[data-zoom="out"]');
  const fit = viewer.querySelector('[data-zoom="fit"]');
  const indicator = viewer.querySelector("output");
  let active, drag, scale = 1;

  function zoom(factor) {
    const x = (frame.scrollLeft + frame.clientWidth / 2) / (frame.scrollWidth || 1);
    const y = (frame.scrollTop + frame.clientHeight / 2) / (frame.scrollHeight || 1);
    scale = Math.max(1, Math.min(3, factor));
    const source = active.querySelector("img");
    const w = source.naturalWidth || source.width;
    const h = source.naturalHeight || source.height;
    const maxHeight = Math.floor(window.innerHeight * .58);
    const width = Math.floor(Math.min(frame.offsetWidth, w, maxHeight * w / h));
    frame.style.maxHeight = maxHeight + "px";
    fullImage.style.width = Math.floor(width * scale) + "px";
    frame.scrollLeft = x * frame.scrollWidth - frame.clientWidth / 2;
    frame.scrollTop = y * frame.scrollHeight - frame.clientHeight / 2;
    frame.classList.toggle("can-pan", scale > 1);
    indicator.textContent = Math.round(scale * 100) + "%";
    zoomOut.disabled = fit.disabled = scale === 1;
    zoomIn.disabled = scale === 3;
  }

  function display(link) {
    active = link;
    const source = link.querySelector("img");
    fullImage.src = link.href;
    fullImage.alt = source.alt;
    fullImage.width = source.naturalWidth || source.width;
    fullImage.height = source.naturalHeight || source.height;
    title.textContent = link.dataset.title || link.closest("figure").querySelector("h2").textContent.trim();
    toggle.hidden = !pair.includes(link);
    toggle.textContent = link === pair[0] ? "View on-site mock-up →" : "← View SOLIDWORKS model";
    if (!viewer.open) viewer.showModal();
    zoom(1);
  }

  images.forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      display(link);
    });
  });
  const swap = () => display(active === pair[0] ? pair[1] : pair[0]);
  toggle.addEventListener("click", swap);
  zoomIn.addEventListener("click", () => zoom(scale + .5));
  zoomOut.addEventListener("click", () => zoom(scale - .5));
  fit.addEventListener("click", () => zoom(1));
  window.addEventListener("resize", () => { if (viewer.open) zoom(scale); });
  viewer.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "+" || event.key === "=") zoom(scale + .5);
    else if (event.key === "-") zoom(scale - .5);
    else if (event.key === "0") zoom(1);
    else if (!toggle.hidden && scale === 1 && ["ArrowLeft", "ArrowRight"].includes(event.key)) swap();
    else return;
    event.preventDefault();
  });

  // Native scrolling handles touch, trackpads and the keyboard.
  fullImage.draggable = false;
  frame.addEventListener("pointerdown", event => {
    if (scale === 1 || event.pointerType !== "mouse" || event.button !== 0) return;
    drag = {x: event.clientX + frame.scrollLeft, y: event.clientY + frame.scrollTop};
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener("pointermove", event => {
    if (!drag) return;
    frame.scrollLeft = drag.x - event.clientX;
    frame.scrollTop = drag.y - event.clientY;
  });
  frame.addEventListener("lostpointercapture", () => { drag = null; });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
}

const viewer = document.querySelector(".tw-viewer");
const images = [...document.querySelectorAll(".tw-pair .tw-image")];

if (viewer?.showModal && images.length === 2) {
  const fullImage = viewer.querySelector("img");
  const title = viewer.querySelector("#tw-enlarged-title");
  const toggle = viewer.querySelector(".tw-switch");
  let index = 0;

  function displayImage(selected) {
    index = selected;
    const link = images[index];
    fullImage.src = link.href;
    fullImage.alt = link.querySelector("img").alt;
    title.textContent = link.closest("figure").querySelector("h2").textContent.trim();
    toggle.textContent = index ? "← View SOLIDWORKS model" : "View on-site mock-up →";
  }

  images.forEach((link, i) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      displayImage(i);
      viewer.showModal();
    });
  });

  toggle.addEventListener("click", () => displayImage(1 - index));
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      displayImage(1 - index);
    }
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
}

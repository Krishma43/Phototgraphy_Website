const filterSelect = document.getElementById("filterSelect");
const sortSelect = document.getElementById("sortSelect");
const galleryGrid = document.getElementById("galleryGrid");
let images = Array.from(galleryGrid.getElementsByTagName("img"));

function renderGallery() {
  const filter = filterSelect.value;
  const sort = sortSelect.value;

  let filteredImages = images.filter(img => {
    return filter === "all" || img.dataset.category === filter;
  });

  filteredImages.sort((a, b) => {
    const dateA = new Date(a.dataset.date);
    const dateB = new Date(b.dataset.date);
    return sort === "newest" ? dateB - dateA : dateA - dateB;
  });

  galleryGrid.innerHTML = '';
  filteredImages.forEach(img => galleryGrid.appendChild(img));
}

filterSelect.addEventListener("change", renderGallery);
sortSelect.addEventListener("change", renderGallery);

renderGallery();
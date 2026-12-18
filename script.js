const portrait = document.getElementById('portrait');
const input = document.getElementById('photo-input');
const status = document.getElementById('photo-status');
const controls = document.getElementById('photo-controls');
const placeholder = 'assets/photo-placeholder.svg';
let selectedUrl = null;
let selectedImage = null;
let publishedPhoto = false;
let selectionVersion = 0;

// A photo committed to assets/photo.jpg appears automatically on the live site.
const existingPhoto = new Image();
existingPhoto.onload = () => {
  publishedPhoto = true;
  if (!selectedUrl) showPublishedPhoto();
};
existingPhoto.src = 'assets/photo.jpg';

function showPublishedPhoto() {
  portrait.src = publishedPhoto ? 'assets/photo.jpg' : placeholder;
  portrait.alt = publishedPhoto ? 'Portrait of Ritushree Mahata' : 'Portrait placeholder for Ritushree Mahata';
  status.textContent = publishedPhoto ? 'Published profile photo.' : 'Add your photo in assets/photo.jpg to publish it.';
}

function clearSelection() {
  selectionVersion++;
  if (selectedUrl) URL.revokeObjectURL(selectedUrl);
  selectedUrl = null;
  selectedImage = null;
  input.value = '';
  controls.hidden = true;
}

input.addEventListener('change', () => {
  const file = input.files[0];
  if (!file) return;
  clearSelection();
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
    showPublishedPhoto();
    status.textContent = 'Please choose a JPEG, PNG, WebP, or GIF image.';
    return;
  }
  const version = selectionVersion;
  selectedUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    if (version !== selectionVersion) return;
    selectedImage = image;
    portrait.src = selectedUrl;
    portrait.alt = 'Selected profile photo preview';
    status.textContent = 'Preview only. Save the JPEG and add it to the repository to publish.';
    controls.hidden = false;
  };
  image.onerror = () => {
    if (version !== selectionVersion) return;
    clearSelection();
    showPublishedPhoto();
    status.textContent = 'This image could not be opened. Please choose another.';
  };
  image.src = selectedUrl;
});

document.getElementById('download-photo').addEventListener('click', () => {
  if (!selectedImage) return;
  const scale = Math.min(1, 1600 / Math.max(selectedImage.naturalWidth, selectedImage.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(selectedImage.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(selectedImage.naturalHeight * scale));
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(selectedImage, 0, 0, canvas.width, canvas.height);
  canvas.toBlob(blob => {
    if (!blob) { status.textContent = 'Could not prepare the photo. Please try another image.'; return; }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'photo.jpg';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/jpeg', 0.9);
});

document.getElementById('reset-photo').addEventListener('click', () => {
  clearSelection();
  showPublishedPhoto();
});
document.getElementById('year').textContent = new Date().getFullYear();

(() => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  const pickBaseBtn = document.getElementById('pickBase');
  const baseInput = document.getElementById('baseInput');
  const baseStatus = document.getElementById('baseStatus');

  const pickOverlayBtn = document.getElementById('pickOverlay');
  const overlayInput = document.getElementById('overlayInput');
  const overlayStatus = document.getElementById('overlayStatus');

  const pickLogoBtn = document.getElementById('pickLogo');
  const logoInput = document.getElementById('logoInput');
  const logoStatus = document.getElementById('logoStatus');

  const sizePercent = document.getElementById('sizePercent');
  const sizePercentVal = document.getElementById('sizePercentVal');
  const cornerRadius = document.getElementById('cornerRadius');
  const cornerRadiusVal = document.getElementById('cornerRadiusVal');
  const marginPx = document.getElementById('marginPx');
  const marginPxVal = document.getElementById('marginPxVal');

  const logoSizePercent = document.getElementById('logoSizePercent');
  const logoSizePercentVal = document.getElementById('logoSizePercentVal');
  const logoCornerRadius = document.getElementById('logoCornerRadius');
  const logoCornerRadiusVal = document.getElementById('logoCornerRadiusVal');
  const logoMarginPx = document.getElementById('logoMarginPx');
  const logoMarginPxVal = document.getElementById('logoMarginPxVal');

  const downloadBtn = document.getElementById('downloadBtn');

  const dropHint = document.getElementById('dropHint');

  /** @type {HTMLImageElement|null} */
  let baseImage = null;
  /** @type {HTMLImageElement|null} */
  let overlayImage = null;
  /** @type {HTMLImageElement|null} */
  let logoImage = null;

  let settings = {
    sizePercent: Number(sizePercent.value),
    cornerRadius: Number(cornerRadius.value),
    marginPx: Number(marginPx.value),
    logoSizePercent: Number(logoSizePercent.value),
    logoCornerRadius: Number(logoCornerRadius.value),
    logoMarginPx: Number(logoMarginPx.value),
  };

  // Persist base image in localStorage as data URL when feasible
  const STORAGE_KEY = 'fixed-base-image';

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function createImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function updateSliderLabels() {
    sizePercentVal.textContent = `${settings.sizePercent}%`;
    cornerRadiusVal.textContent = `${settings.cornerRadius}px`;
    marginPxVal.textContent = `${settings.marginPx}px`;
    logoSizePercentVal.textContent = `${settings.logoSizePercent}%`;
    logoCornerRadiusVal.textContent = `${settings.logoCornerRadius}px`;
    logoMarginPxVal.textContent = `${settings.logoMarginPx}px`;
  }

  function fitCanvasToImage(img) {
    const maxW = Math.min(window.innerWidth - 40, 2000);
    const maxH = Math.min(window.innerHeight - 220, 2000);
    const scale = Math.min(maxW / img.width, maxH / img.height, 1);
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
  }

  function draw() {
    if (!baseImage) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    fitCanvasToImage(baseImage);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw base, scaled to canvas
    ctx.drawImage(baseImage, 0, 0, canvas.width, canvas.height);

    if (overlayImage) {
      const overlayTargetWidth = Math.round((settings.sizePercent / 100) * canvas.width);
      const overlayScale = overlayTargetWidth / overlayImage.width;
      const overlayTargetHeight = Math.round(overlayImage.height * overlayScale);

      const x = canvas.width - settings.marginPx - overlayTargetWidth;
      const y = canvas.height - settings.marginPx - overlayTargetHeight;

      const r = Math.min(settings.cornerRadius, Math.min(overlayTargetWidth, overlayTargetHeight) / 2);

      ctx.save();
      roundedRectPath(ctx, x, y, overlayTargetWidth, overlayTargetHeight, r);
      ctx.clip();
      ctx.drawImage(overlayImage, x, y, overlayTargetWidth, overlayTargetHeight);
      ctx.restore();
    }

    if (logoImage) {
      const logoTargetWidth = Math.round((settings.logoSizePercent / 100) * canvas.width);
      const logoScale = logoTargetWidth / logoImage.width;
      const logoTargetHeight = Math.round(logoImage.height * logoScale);

      const lx = settings.logoMarginPx;
      const ly = settings.logoMarginPx;
      const lr = Math.min(settings.logoCornerRadius, Math.min(logoTargetWidth, logoTargetHeight) / 2);

      ctx.save();
      roundedRectPath(ctx, lx, ly, logoTargetWidth, logoTargetHeight, lr);
      ctx.clip();
      ctx.drawImage(logoImage, lx, ly, logoTargetWidth, logoTargetHeight);
      ctx.restore();
    }
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  async function handleChooseBase(file) {
    try {
      const dataUrl = await readFileAsDataURL(file);
      const img = await createImage(dataUrl);
      baseImage = img;
      baseStatus.textContent = `${file.name} (${img.width}×${img.height})`;
      // Persist
      try { localStorage.setItem(STORAGE_KEY, dataUrl); } catch (e) {}
      draw();
    } catch (e) {
      baseStatus.textContent = '底图加载失败';
      console.error(e);
    }
  }

  async function handleChooseOverlay(file) {
    try {
      const dataUrl = await readFileAsDataURL(file);
      const img = await createImage(dataUrl);
      overlayImage = img;
      overlayStatus.textContent = `${file.name}`;
      draw();
    } catch (e) {
      overlayStatus.textContent = '照片加载失败';
      console.error(e);
    }
  }

  async function handleChooseLogo(file) {
    try {
      const dataUrl = await readFileAsDataURL(file);
      const img = await createImage(dataUrl);
      logoImage = img;
      logoStatus.textContent = `${file.name}`;
      draw();
    } catch (e) {
      logoStatus.textContent = 'Logo 加载失败';
      console.error(e);
    }
  }

  // Load persisted base image if any
  (async () => {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      try {
        const img = await createImage(cached);
        baseImage = img;
        baseStatus.textContent = `已载入固定底图 (${img.width}×${img.height})`;
        draw();
      } catch {}
    }
  })();

  // Wire buttons
  pickBaseBtn.addEventListener('click', () => baseInput.click());
  baseInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleChooseBase(file);
    baseInput.value = '';
  });

  pickOverlayBtn.addEventListener('click', () => overlayInput.click());
  overlayInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleChooseOverlay(file);
    overlayInput.value = '';
  });

  pickLogoBtn.addEventListener('click', () => logoInput.click());
  logoInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleChooseLogo(file);
    logoInput.value = '';
  });

  // Drag and drop
  ;['dragenter','dragover','dragleave','drop'].forEach(evt => {
    document.addEventListener(evt, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
  });
  document.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt?.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    // Heuristic: base -> overlay -> logo
    if (!baseImage) handleChooseBase(file);
    else if (!overlayImage) handleChooseOverlay(file);
    else if (!logoImage) handleChooseLogo(file);
    else handleChooseOverlay(file);
  });

  // Sliders
  sizePercent.addEventListener('input', () => {
    settings.sizePercent = Number(sizePercent.value);
    updateSliderLabels();
    draw();
  });
  cornerRadius.addEventListener('input', () => {
    settings.cornerRadius = Number(cornerRadius.value);
    updateSliderLabels();
    draw();
  });
  marginPx.addEventListener('input', () => {
    settings.marginPx = Number(marginPx.value);
    updateSliderLabels();
    draw();
  });

  logoSizePercent.addEventListener('input', () => {
    settings.logoSizePercent = Number(logoSizePercent.value);
    updateSliderLabels();
    draw();
  });
  logoCornerRadius.addEventListener('input', () => {
    settings.logoCornerRadius = Number(logoCornerRadius.value);
    updateSliderLabels();
    draw();
  });
  logoMarginPx.addEventListener('input', () => {
    settings.logoMarginPx = Number(logoMarginPx.value);
    updateSliderLabels();
    draw();
  });

  // Download
  downloadBtn.addEventListener('click', () => {
    if (!baseImage) return;
    // Re-render to original base resolution for export
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');
    exportCanvas.width = baseImage.width;
    exportCanvas.height = baseImage.height;
    exportCtx.drawImage(baseImage, 0, 0, exportCanvas.width, exportCanvas.height);
    if (overlayImage) {
      const targetWidth = Math.round((settings.sizePercent / 100) * exportCanvas.width);
      const scale = targetWidth / overlayImage.width;
      const targetHeight = Math.round(overlayImage.height * scale);
      const x = exportCanvas.width - settings.marginPx - targetWidth;
      const y = exportCanvas.height - settings.marginPx - targetHeight;
      const r = Math.min(settings.cornerRadius, Math.min(targetWidth, targetHeight) / 2);
      exportCtx.save();
      roundedRectPath(exportCtx, x, y, targetWidth, targetHeight, r);
      exportCtx.clip();
      exportCtx.drawImage(overlayImage, x, y, targetWidth, targetHeight);
      exportCtx.restore();
    }

    if (logoImage) {
      const targetWidth = Math.round((settings.logoSizePercent / 100) * exportCanvas.width);
      const scale = targetWidth / logoImage.width;
      const targetHeight = Math.round(logoImage.height * scale);
      const x = settings.logoMarginPx;
      const y = settings.logoMarginPx;
      const r = Math.min(settings.logoCornerRadius, Math.min(targetWidth, targetHeight) / 2);
      exportCtx.save();
      roundedRectPath(exportCtx, x, y, targetWidth, targetHeight, r);
      exportCtx.clip();
      exportCtx.drawImage(logoImage, x, y, targetWidth, targetHeight);
      exportCtx.restore();
    }

    const url = exportCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = '合成图.png';
    a.click();
  });

  updateSliderLabels();
})();



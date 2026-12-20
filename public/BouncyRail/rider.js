/* Bounce pose and the rider photo painted onto the main-page rail. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RiderKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function bouncePose(t, travel) {
    const air = Math.max(0.25, travel * 1.35);
    let f = 0;
    let hop = 0;
    if (t < 0.32) hop = air * (1 - t / 0.32);
    else if (t < 0.5) f = (t - 0.32) / 0.18;
    else if (t < 0.68) f = 1 - (t - 0.5) / 0.18;
    else hop = air * ((t - 0.68) / 0.32);
    return { f, hop };
  }

  /* Same cut as the rider GIF: a near-black backdrop drops out, the photo stays. */
  function knockOutPixels(data) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] + data[i + 1] + data[i + 2] < 40) data[i + 3] = 0;
    }
    return data;
  }

  /* Near-white and near-black become clear. Everything else becomes solid black. */
  function blackOutPixels(data) {
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (a < 16 || max < 28 || min > 235) data[i + 3] = 0;
      else {
        data[i] = 0;
        data[i + 1] = 0;
        data[i + 2] = 0;
        data[i + 3] = 255;
      }
    }
    return data;
  }

  function skate(ctx, x, y, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(40, -1);
    ctx.lineTo(44, 12);
    ctx.lineTo(-14, 10);
    ctx.closePath();
    ctx.fill();
    [4, 18, 32].forEach((wx) => {
      ctx.beginPath();
      ctx.arc(wx, 18, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function paintPose(ctx, color, swell) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.arc(112, 48, 22 + swell * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 36 + swell;
    ctx.beginPath();
    ctx.moveTo(102, 70);
    ctx.lineTo(118, 158);
    ctx.stroke();
    ctx.lineWidth = 16 + swell;
    ctx.beginPath();
    ctx.moveTo(94, 92);
    ctx.quadraticCurveTo(46, 48, 36, 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(32, 16, 10 + swell * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(124, 100);
    ctx.quadraticCurveTo(170, 132, 178, 178);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(182, 188, 10 + swell * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 22 + swell;
    ctx.beginPath();
    ctx.moveTo(116, 154);
    ctx.quadraticCurveTo(162, 230, 148, 304);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(98, 156);
    ctx.quadraticCurveTo(40, 230, 62, 308);
    ctx.stroke();
    skate(ctx, 124, 304, 0.35);
    skate(ctx, 28, 308, -0.55);
  }

  function drawSilhouette(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    const s = Math.min(w / 210, h / 360);
    ctx.translate((w - 210 * s) / 2, h - 360 * s);
    ctx.scale(s, s);
    paintPose(ctx, "#f7f4ee", 3);
    paintPose(ctx, "#000000", 0);
    ctx.restore();
  }

  function paintRider(ctx, w, h, image, blackout) {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    if (!image) {
      drawSilhouette(ctx, w, h);
      return "silhouette";
    }
    const iw = image.naturalWidth || image.width;
    const ih = image.naturalHeight || image.height;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(image, (w - dw) / 2, h - dh, dw, dh);
    const frame = ctx.getImageData(0, 0, w, h);
    knockOutPixels(frame.data);
    if (blackout) blackOutPixels(frame.data);
    ctx.putImageData(frame, 0, 0);
    return blackout ? "photo-silhouette" : "photo";
  }

  return { bouncePose, knockOutPixels, blackOutPixels, drawSilhouette, paintRider };
});

// The PDF library cannot filter images, so a black-and-white photo is a grey copy made here,
// in the worker or on the page; the saved photo stays in colour.

let last = { source: '', grey: '' }

function dataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** A grey copy of the photo `source` (a data URL), or `source` itself if the browser can't make one. */
export async function greyPhoto(source) {
  // The same photo is drawn again on every change to the CV: it is greyed once
  if (last.source === source) return last.grey
  try {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob())
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const context = canvas.getContext('2d')
    context.drawImage(bitmap, 0, 0)
    const image = context.getImageData(0, 0, bitmap.width, bitmap.height)
    const pixels = image.data
    for (let i = 0; i < pixels.length; i += 4) {
      // How bright each colour looks to the eye, not a plain average (green looks brighter)
      const grey = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]
      pixels[i] = pixels[i + 1] = pixels[i + 2] = grey
    }
    context.putImageData(image, 0, 0)
    const grey = await dataUrl(await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 }))
    last = { source, grey }
    return grey
  } catch {
    return source
  }
}

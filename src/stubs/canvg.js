// jspdf lazily imports canvg only for doc.addSvgAsImage(), which this app never uses.
// Aliasing canvg to this stub (see vite.config.mjs) keeps canvg and its core-js
// polyfills (~130 KB) out of the build.
const Canvg = {
  fromString() {
    throw new Error('SVG rendering in PDFs (canvg) is not included in this build')
  },
}

export default Canvg

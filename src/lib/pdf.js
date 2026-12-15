import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'

// Snapshots the parchment element and saves it as a single-page PDF sized to the element.
export async function downloadAgreementPdf(el, refNo) {
  const width = Math.ceil(el.scrollWidth || el.offsetWidth || el.getBoundingClientRect().width)
  const height = Math.ceil(el.scrollHeight || el.offsetHeight || el.getBoundingClientRect().height)
  const png = await toPng(el, {
    pixelRatio: 2.5,
    cacheBust: true,
    backgroundColor: '#fbf7ec',
    width,
    height,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      maxHeight: 'none',
      height: `${height}px`,
      overflow: 'visible',
      margin: '0',
    },
  })
  const w = (72 * width) / 96
  const h = (72 * height) / 96
  const doc = new jsPDF({ unit: 'pt', format: [w, h], orientation: w > h ? 'landscape' : 'portrait' })
  doc.setProperties({ title: 'Certificate of Forgiveness' })
  doc.addImage(png, 'PNG', 0, 0, w, h)
  const url = URL.createObjectURL(doc.output('blob'))
  const a = document.createElement('a')
  a.href = url
  a.download = `love-agreement-${refNo}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
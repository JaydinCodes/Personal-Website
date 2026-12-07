import { ImageResponse } from 'next/og'

export const alt = 'Jaydin Morrison, software engineer and digital builder'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', background: '#0b0b0e', color: '#f1f0ec', padding: 64, flexDirection: 'column', justifyContent: 'center' }}>
      <div style={{ display: 'flex', position: 'absolute', right: 55, top: 58, width: 285, height: 285, border: '2px solid #b5a6ff', transform: 'rotate(28deg)' }} />
      <div style={{ display: 'flex', position: 'absolute', right: 105, top: 125, width: 247, height: 247, border: '2px solid #daff45', transform: 'rotate(-10deg)' }} />
      <div style={{ display: 'flex', color: '#daff45', fontSize: 24, marginBottom: 26 }}>INDEPENDENT DEVELOPER / PORTFOLIO</div>
      <div style={{ display: 'flex', fontSize: 106, lineHeight: 0.95, fontWeight: 800 }}>JAYDIN</div>
      <div style={{ display: 'flex', fontSize: 106, lineHeight: 0.95, fontWeight: 800 }}>MORRISON<span style={{ color: '#daff45' }}>.</span></div>
      <div style={{ display: 'flex', marginTop: 35, paddingTop: 22, borderTop: '1px solid #625969', fontSize: 27, color: '#b5a6ff' }}>SOFTWARE ENGINEER &amp; DIGITAL BUILDER</div>
    </div>,
    size,
  )
}
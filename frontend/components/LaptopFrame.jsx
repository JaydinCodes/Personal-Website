import Image from 'next/image'
import styles from './LaptopFrame.module.css'

export function LaptopFrame({ children }) {
  return <div className={styles.laptop} data-laptop-frame>
    <div className={styles.pose} data-laptop-pose>
      <div className={styles.hardware} data-laptop-hardware>
        <div className={styles.lid} data-laptop-lid>
          <div className={styles.lidShell} aria-hidden="true" />
          <div className={styles.lidFace}>
            <div className={styles.display}>
              {children}
              <div className={styles.wake} data-laptop-wake aria-hidden="true" />
            </div>
          </div>
        </div>
        <div className={styles.deck} aria-hidden="true">
          <div className={styles.keyboard} />
          <div className={styles.trackpad} />
        </div>
        <div className={styles.base} aria-hidden="true" />
      </div>
    </div>
  </div>
}

export function PhoneFrame({ cover, sizes = '(max-width: 760px) 30vw, 190px' }) {
  return <div className={styles.phone} data-phone-frame>
    <div className={styles.phoneBody}>
      <div className={styles.phoneScreen} data-crop-top={cover.cropTop || undefined}>
        <Image src={cover.src} alt={cover.alt} fill sizes={sizes} />
      </div>
    </div>
  </div>
}

export function LaptopPreview({ cover, sizes, paired = false }) {
  const Preview = cover.label ? 'figure' : 'div'
  const hasPhone = paired && Boolean(cover.mobile)
  return <Preview className={`${styles.preview}${hasPhone ? ` ${styles.paired}` : ''}`} data-laptop-preview data-paired={hasPhone ? 'true' : undefined}>
    <div className={styles.stage}>
      <LaptopFrame>
        <div className={styles.capture} data-editorial={cover.editorial || undefined} data-crop-top={cover.cropTop || undefined} data-align-left={cover.alignLeft || undefined}>
          <Image src={cover.src} alt={cover.alt} fill sizes={sizes} />
        </div>
      </LaptopFrame>
      {hasPhone && <PhoneFrame cover={{ ...cover.mobile, cropTop: cover.cropTop }} />}
    </div>
    {cover.label && <figcaption>{cover.label}</figcaption>}
  </Preview>
}

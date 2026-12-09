import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import ffmpegPath from 'ffmpeg-static'

const ROOT = process.cwd()
const REAL_DIR = path.join(ROOT, 'public', 'foto real')
const COUPLE_DIR = path.join(ROOT, 'public', 'images', 'couple')
const GALLERY_DIR = path.join(ROOT, 'public', 'images', 'gallery')
const MUSIC_PATH = path.join(ROOT, 'public', 'music', 'wedding-theme.mp3')
const VIDEO_PATH = path.join(ROOT, 'public', 'videos', 'prewedding.mp4')

fs.mkdirSync(COUPLE_DIR, { recursive: true })
fs.mkdirSync(GALLERY_DIR, { recursive: true })
fs.mkdirSync(path.dirname(VIDEO_PATH), { recursive: true })

const TARGETS = [
  { name: 'cover', outDir: COUPLE_DIR, srcFile: 'prewed.jpeg' },
  { name: 'hero', outDir: COUPLE_DIR, srcFile: 'prewed.jpeg' },
  { name: 'groom', outDir: COUPLE_DIR, srcFile: 'wisuda.jpeg' },
  { name: 'bride', outDir: COUPLE_DIR, srcFile: 'wisuda2.jpeg' },
  { name: 'closing', outDir: COUPLE_DIR, srcFile: 'bromo.jpeg' },
  { name: 'gallery-1', outDir: GALLERY_DIR, srcFile: 'prewed.jpeg' },
  { name: 'gallery-2', outDir: GALLERY_DIR, srcFile: 'wisuda3.jpeg' },
  { name: 'gallery-3', outDir: GALLERY_DIR, srcFile: 'bromo.jpeg' },
  { name: 'gallery-4', outDir: GALLERY_DIR, srcFile: 'dieng.jpeg' },
  { name: 'gallery-5', outDir: GALLERY_DIR, srcFile: 'dieng2.jpeg' },
  { name: 'gallery-6', outDir: GALLERY_DIR, srcFile: 'labuan bajo.jpeg' },
  { name: 'gallery-7', outDir: GALLERY_DIR, srcFile: 'bc_belanda.png' },
  { name: 'gallery-8', outDir: GALLERY_DIR, srcFile: 'wisuda2.jpeg' }
]

async function convertRealPhotos() {
  for (const item of TARGETS) {
    const srcPath = path.join(REAL_DIR, item.srcFile)
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Real photo not found: ${srcPath}`)
    }

    const base = sharp(srcPath).rotate()
    for (const width of [800, 1600]) {
      const resized = base.clone().resize({
        width,
        withoutEnlargement: true
      })

      await resized
        .clone()
        .webp({ quality: width === 800 ? 84 : 88, effort: 5 })
        .toFile(path.join(item.outDir, `${item.name}-${width}.webp`))

      await resized
        .clone()
        .avif({ quality: width === 800 ? 58 : 64, effort: 4 })
        .toFile(path.join(item.outDir, `${item.name}-${width}.avif`))
    }

    console.log(`Processed ${item.srcFile} -> ${item.name} (800/1600 WebP + AVIF)`)
  }
}

/**
 * Renders a 10-second 720p H.264 montage from portrait couple photos by placing
 * each sharp portrait over a softly blurred, darkened ambient background of itself
 * so zero faces are cropped in the 16:9 widescreen cinema player.
 */
function buildPortraitSafeVideo() {
  if (!ffmpegPath || !fs.existsSync(MUSIC_PATH)) {
    console.warn('Skipping video rebuild: ffmpeg-static or music file missing')
    return
  }

  const inputs = [
    path.join(GALLERY_DIR, 'gallery-1-1600.webp'),
    path.join(GALLERY_DIR, 'gallery-2-1600.webp'),
    path.join(GALLERY_DIR, 'gallery-3-1600.webp'),
    path.join(GALLERY_DIR, 'gallery-7-1600.webp')
  ]

  const slideChains = inputs.map((_, idx) => {
    return [
      `[${idx}:v]split=2[bg${idx}][fg${idx}]`,
      `[bg${idx}]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,gblur=sigma=24,eq=brightness=-0.22:saturation=0.8[bgb${idx}]`,
      `[fg${idx}]scale=-2:700,setsar=1[fgb${idx}]`,
      `[bgb${idx}][fgb${idx}]overlay=(W-w)/2:(H-h)/2,setsar=1,fps=25,trim=duration=3,setpts=PTS-STARTPTS[v${idx}]`
    ].join(';')
  })

  const filterComplex = [
    ...slideChains,
    '[v0][v1]xfade=transition=fade:duration=0.5:offset=2.5[v01]',
    '[v01][v2]xfade=transition=fade:duration=0.5:offset=5.0[v012]',
    '[v012][v3]xfade=transition=fade:duration=0.5:offset=7.5,format=yuv420p[vout]'
  ].join(';')

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-loop', '1', '-t', '3', '-i', inputs[0],
      '-loop', '1', '-t', '3', '-i', inputs[1],
      '-loop', '1', '-t', '3', '-i', inputs[2],
      '-loop', '1', '-t', '3', '-i', inputs[3],
      '-i', MUSIC_PATH,
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-map', '4:a',
      '-t', '10.0',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-af', 'afade=t=in:st=0:d=0.6,afade=t=out:st=8.8:d=1.2',
      '-movflags', '+faststart',
      VIDEO_PATH
    ],
    { stdio: 'pipe' }
  )

  console.log(`Rebuilt ${VIDEO_PATH} (${(fs.statSync(VIDEO_PATH).size / 1024).toFixed(1)} KB)`)
}

async function main() {
  await convertRealPhotos()
  buildPortraitSafeVideo()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

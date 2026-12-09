import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import { Mp3Encoder } from '@breezystack/lamejs'
import ffmpegPath from 'ffmpeg-static'

const ROOT = process.cwd()
const RAW_DIR = process.env.RAW_IMAGES_DIR || path.join(ROOT, 'scripts', '.raw-images')
const COUPLE_DIR = path.join(ROOT, 'public', 'images', 'couple')
const GALLERY_DIR = path.join(ROOT, 'public', 'images', 'gallery')
const MUSIC_DIR = path.join(ROOT, 'public', 'music')
const VIDEO_DIR = path.join(ROOT, 'public', 'videos')

fs.mkdirSync(COUPLE_DIR, { recursive: true })
fs.mkdirSync(GALLERY_DIR, { recursive: true })
fs.mkdirSync(MUSIC_DIR, { recursive: true })
fs.mkdirSync(VIDEO_DIR, { recursive: true })

function resolveRawImage(name) {
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const candidate = path.join(RAW_DIR, `${name}${ext}`)
    if (fs.existsSync(candidate)) return candidate
  }
  return ''
}

const IMAGE_TARGETS = [
  { name: 'cover', outDir: COUPLE_DIR },
  { name: 'hero', outDir: COUPLE_DIR },
  { name: 'bride', outDir: COUPLE_DIR },
  { name: 'groom', outDir: COUPLE_DIR },
  { name: 'closing', outDir: COUPLE_DIR },
  { name: 'gallery-1', outDir: GALLERY_DIR },
  { name: 'gallery-2', outDir: GALLERY_DIR },
  { name: 'gallery-3', outDir: GALLERY_DIR },
  { name: 'gallery-4', outDir: GALLERY_DIR },
  { name: 'gallery-5', outDir: GALLERY_DIR },
  { name: 'gallery-6', outDir: GALLERY_DIR }
]

async function convertImages() {
  let converted = 0
  for (const item of IMAGE_TARGETS) {
    const srcPath = resolveRawImage(item.name)
    if (!srcPath) {
      console.warn(`Skipped ${item.name}: place ${item.name}.jpg/.png in ${RAW_DIR}`)
      continue
    }

    const basePipeline = sharp(srcPath).rotate()

    for (const width of [800, 1600]) {
      const pipeline = basePipeline.clone().resize({
        width,
        withoutEnlargement: true
      })

      await pipeline
        .clone()
        .webp({ quality: width === 800 ? 82 : 85, effort: 5 })
        .toFile(path.join(item.outDir, `${item.name}-${width}.webp`))

      await pipeline
        .clone()
        .avif({ quality: width === 800 ? 55 : 60, effort: 4 })
        .toFile(path.join(item.outDir, `${item.name}-${width}.avif`))
    }
    converted += 1
    console.log(`Converted ${item.name} -> 800/1600 WebP + AVIF`)
  }
  return converted
}

function synthesizeWeddingMusic() {
  const sampleRate = 44100
  const durationSec = 24
  const totalSamples = sampleRate * durationSec
  const left = new Float32Array(totalSamples)
  const right = new Float32Array(totalSamples)

  const chords = [
    [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
    [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj7
    [196.0, 246.94, 293.66, 329.63, 440.0] // G6
  ]

  const chordDuration = 6
  const arpeggioOffsets = [0.0, 0.35, 0.72, 1.1, 1.55, 2.2, 2.9, 3.65, 4.4]

  for (let c = 0; c < chords.length; c++) {
    const chordStart = c * chordDuration
    const notes = chords[c]

    for (let i = 0; i < chordDuration * sampleRate; i++) {
      const idx = Math.floor(chordStart * sampleRate) + i
      if (idx >= totalSamples) break
      const t = i / sampleRate
      const env = Math.sin(Math.PI * (t / chordDuration)) ** 1.35 * 0.14
      let padL = 0
      let padR = 0
      for (let n = 0; n < 3; n++) {
        const freq = notes[n] * 0.5
        const phase = 2 * Math.PI * freq * (idx / sampleRate)
        padL += Math.sin(phase) * (1 + 0.2 * Math.sin(phase * 0.5))
        padR += Math.sin(phase + 0.08 * (n + 1))
      }
      left[idx] += (padL / 3) * env
      right[idx] += (padR / 3) * env
    }

    arpeggioOffsets.forEach((offset, stepIdx) => {
      const freq = notes[stepIdx % notes.length]
      const noteStart = Math.floor((chordStart + offset) * sampleRate)
      const noteLen = Math.floor(3.4 * sampleRate)
      const pan = stepIdx % 2 === 0 ? -0.22 : 0.22
      for (let i = 0; i < noteLen; i++) {
        const idx = noteStart + i
        if (idx >= totalSamples) break
        const t = i / sampleRate
        const attack = Math.min(1, t / 0.025)
        const decay = Math.exp(-t * 1.45)
        const tone =
          0.72 * Math.sin(2 * Math.PI * freq * t) +
          0.2 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 2.5) +
          0.08 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t * 4)
        const amp = attack * decay * 0.17
        left[idx] += tone * amp * (1 - pan)
        right[idx] += tone * amp * (1 + pan)
      }
    })
  }

  const fadeSamples = Math.floor(1.2 * sampleRate)
  for (let i = 0; i < fadeSamples; i++) {
    const g = i / fadeSamples
    left[i] *= g
    right[i] *= g
    left[totalSamples - 1 - i] *= g
    right[totalSamples - 1 - i] *= g
  }

  const pcmLeft = new Int16Array(totalSamples)
  const pcmRight = new Int16Array(totalSamples)
  for (let i = 0; i < totalSamples; i++) {
    const l = Math.tanh(left[i] * 1.15)
    const r = Math.tanh(right[i] * 1.15)
    pcmLeft[i] = Math.max(-32767, Math.min(32767, Math.round(l * 32767)))
    pcmRight[i] = Math.max(-32767, Math.min(32767, Math.round(r * 32767)))
  }

  const encoder = new Mp3Encoder(2, sampleRate, 128)
  const mp3Data = []
  const chunkSize = 1152
  for (let i = 0; i < totalSamples; i += chunkSize) {
    const lChunk = pcmLeft.subarray(i, i + chunkSize)
    const rChunk = pcmRight.subarray(i, i + chunkSize)
    const buf = encoder.encodeBuffer(lChunk, rChunk)
    if (buf.length > 0) mp3Data.push(Buffer.from(buf))
  }
  const endBuf = encoder.flush()
  if (endBuf.length > 0) mp3Data.push(Buffer.from(endBuf))

  const outMp3 = path.join(MUSIC_DIR, 'wedding-theme.mp3')
  fs.writeFileSync(outMp3, Buffer.concat(mp3Data))
  console.log(`Generated ${outMp3} (${(fs.statSync(outMp3).size / 1024).toFixed(1)} KB)`)
  return outMp3
}

function buildPreweddingVideo(mp3Path) {
  if (!ffmpegPath) {
    console.warn('ffmpeg-static not found, skipping MP4 generation')
    return
  }

  const img1 = path.join(COUPLE_DIR, 'hero-1600.webp')
  const img2 = path.join(GALLERY_DIR, 'gallery-4-1600.webp')
  const img3 = path.join(COUPLE_DIR, 'closing-1600.webp')

  if (![img1, img2, img3].every((p) => fs.existsSync(p))) {
    console.warn('Required images missing for video generation')
    return
  }

  const outMp4 = path.join(VIDEO_DIR, 'prewedding.mp4')
  const filterComplex = [
    "[0:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1280:720,zoompan=z='min(zoom+0.0009,1.12)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1280x720:fps=25,setsar=1,trim=duration=3,setpts=PTS-STARTPTS[v0]",
    "[1:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1280:720,zoompan=z='min(zoom+0.0009,1.12)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1280x720:fps=25,setsar=1,trim=duration=3,setpts=PTS-STARTPTS[v1]",
    "[2:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1280:720,zoompan=z='min(zoom+0.0009,1.12)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1280x720:fps=25,setsar=1,trim=duration=3,setpts=PTS-STARTPTS[v2]",
    '[v0][v1]xfade=transition=fade:duration=0.6:offset=2.4[v01]',
    '[v01][v2]xfade=transition=fade:duration=0.6:offset=4.8,format=yuv420p[vout]'
  ].join(';')

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-loop', '1', '-t', '3', '-i', img1,
      '-loop', '1', '-t', '3', '-i', img2,
      '-loop', '1', '-t', '3', '-i', img3,
      '-i', mp3Path,
      '-filter_complex', filterComplex,
      '-map', '[vout]',
      '-map', '3:a',
      '-t', '7.8',
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '24',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-af', 'afade=t=in:st=0:d=0.6,afade=t=out:st=6.6:d=1.2',
      '-movflags', '+faststart',
      outMp4
    ],
    { stdio: 'pipe' }
  )

  console.log(`Generated ${outMp4} (${(fs.statSync(outMp4).size / 1024).toFixed(1)} KB)`)
}

async function main() {
  await convertImages()
  const mp3Path = synthesizeWeddingMusic()
  buildPreweddingVideo(mp3Path)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

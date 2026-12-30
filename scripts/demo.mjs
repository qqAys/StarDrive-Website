// Original print studies for a fictional studio. Only image file contents are drawn here.
import sharp from 'sharp'
export async function print(i) {
  const [sky, sun, far, near, ink] = [
    ['#f5dbc0', '#f26039', '#cd7353', '#9e4332', '#472c39'],
    ['#9cdad5', '#fff5d8', '#428689', '#115765', '#143749'],
    ['#b6cbfb', '#fffbea', '#677bcb', '#3347a1', '#192861'],
    ['#f4deb1', '#f69d34', '#96a984', '#43776a', '#293e3b'],
    ['#eccad1', '#fcf1da', '#b67c98', '#784769', '#483354'],
    ['#a4c4cd', '#fae9b8', '#719ba6', '#35637b', '#1d3547'],
    ['#ffc381', '#fff5ba', '#e66842', '#932f30', '#281e35'],
    ['#c4c6f7', '#fff9ee', '#a18bdc', '#6c60b0', '#2b2357'],
  ][i]
  const paths = [
    'M0 370 180 205 240 253 465 125 850 410V620H0',
    'M0 110 Q205 190 345 360 T900 280V600H0',
    'M0 395 Q235 270 410 392 T900 300V600H0',
    'M0 304 210 125 452 351 615 174 880 382V600H0',
    'M0 310 C240 400 495 130 850 82V600H0',
  ]
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="540"><rect width="840" height="540" fill="' +
    sky +
    '"/><circle cx="' +
    [610, 458, 224, 352, 232, 620, 354, 480][i] +
    '" cy="' +
    (160 + (i % 3) * 29) +
    '" r="' +
    (92 + (i % 3) * 21) +
    '" fill="' +
    sun +
    '"/>' +
    [far, near, ink]
      .map(
        (c, k) =>
          '<path fill="' +
          c +
          '" transform="translate(0 ' +
          (k * 94 - 22) +
          ')" d="' +
          paths[(i + k) % 5] +
          '"/>',
      )
      .join('') +
    '</svg>'
  return sharp(Buffer.from(svg)).png().toBuffer()
}

// Fontes locais (SIL Open Font License): Inter, Inter Display e JetBrains Mono, em public/fonts.
import { continueRender, delayRender, staticFile } from 'remotion';

const FACES: [string, string, number][] = [
  ['Inter', 'Inter-Light.otf', 300], ['Inter', 'Inter-Regular.otf', 400], ['Inter', 'Inter-Medium.otf', 500],
  ['Inter', 'Inter-SemiBold.otf', 600], ['Inter', 'Inter-Bold.otf', 700], ['Inter', 'Inter-ExtraBold.otf', 800],
  ['Inter Display', 'InterDisplay-Light.otf', 300], ['Inter Display', 'InterDisplay-Medium.otf', 500],
  ['Inter Display', 'InterDisplay-SemiBold.otf', 600], ['Inter Display', 'InterDisplay-Bold.otf', 700],
  ['Inter Display', 'InterDisplay-Bold.otf', 800],
  ['JetBrains Mono', 'JetBrainsMono-Regular.ttf', 400], ['JetBrains Mono', 'JetBrainsMono-Medium.ttf', 500],
  ['JetBrains Mono', 'JetBrainsMono-SemiBold.ttf', 600], ['JetBrains Mono', 'JetBrainsMono-SemiBold.ttf', 700],
];

let started = false;
export const loadFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('fontes');
  Promise.all(
    FACES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { weight: String(weight) });
      return face.load().then((loaded) => (document.fonts as unknown as Set<FontFace>).add(loaded));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};

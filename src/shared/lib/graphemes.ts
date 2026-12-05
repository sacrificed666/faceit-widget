const segmenter = new Intl.Segmenter();

// The characters a reader sees, so an emoji or an accent counts once
export const graphemes = (text: string): string[] => Array.from(segmenter.segment(text), (part) => part.segment);

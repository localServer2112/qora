import clsx, { type ClassValue } from 'clsx';
export { type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { shadows, texts, borderRadii } from '@/utils/scale';

export const twMergeConfig = {
  extend: {
    classGroups: {
      'font-size': [
        {
          text: texts,
        },
      ],
      shadow: [
        {
          shadow: shadows,
        },
      ],
      rounded: [
        {
          rounded: borderRadii,
        },
      ],
    },
  },
};

const customTwMerge = extendTailwindMerge(twMergeConfig);

/**
 * Utilizes `clsx` with `tailwind-merge`, use in cases of possible class conflicts.
 */
export function cn(...classes: ClassValue[]) {
  return customTwMerge(clsx(...classes));
}

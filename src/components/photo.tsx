import { Image, type ImageProps } from "react-native";

import { IMAGES, type ImageKey } from "@/data/images";

type Props = Omit<ImageProps, "source"> & {
  /** Key from `data/images.ts` (unknown keys render nothing). */
  name: ImageKey | (string & {});
  className?: string;
};

/** Local photo by key. Size and shape come from `className` (e.g. "size-16 rounded-full"). */
export function Photo({ name, className, ...props }: Props) {
  const source = /^https:\/\//.test(name) ? { uri: name } : IMAGES[name as ImageKey];
  if (!source) return null;
  return <Image source={source} resizeMode="cover" className={className} {...props} />;
}

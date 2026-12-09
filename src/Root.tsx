import { MyComposition } from "./Composition";
import { StyleFrames } from "./lyric/StyleFrames";
import { Lyrics } from "./lyric/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <StyleFrames />
      <Lyrics />
    </>
  );
};

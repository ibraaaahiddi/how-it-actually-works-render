import {Composition} from "remotion";
import {BlackHole} from "./BlackHole";
import {DamRebuilt} from "./DamRebuilt";
import {FiverrGig} from "./FiverrGig";
import {MotionKit} from "./MotionKit";
import {MotionFiber} from "./motion/MotionFiber";
import {MotionGlass} from "./motion/MotionGlass";
import {MotionGradient} from "./motion/MotionGradient";
import {MotionLiquidLogo} from "./motion/MotionLiquidLogo";
import {MotionTitle} from "./motion/MotionTitle";
import {FridgeExplain} from "./FridgeExplain";
import {SpaceExplain} from "./SpaceExplain";
import {DamExplain, DAM_DURATION} from "./DamExplain";
import {DamExplainV2, DAM2_DURATION} from "./DamExplainV2";
import {Dam3DTest} from "./Dam3DTest";
import {Dam3DZack} from "./Dam3DZack";
import {Scene01C} from "./Scene01C";
import {ShortHookA} from "./ShortHookA";
import {ShortStory} from "./ShortStory";
import {TimelineRenderer} from "./TimelineRenderer";
import storyData from "./story.json";

const total = (storyData as {frames: number}[]).reduce(
  (acc, seg) => acc + seg.frames,
  0,
);

const totalDuration = total;

export const RemotionRoot = () => {
  return (
    <>
      <Composition id="DamRebuilt" component={DamRebuilt} durationInFrames={1660} fps={30} width={1080} height={1920} />
      <Composition id="BlackHole" component={BlackHole} durationInFrames={1125} fps={30} width={1080} height={1920} />
      <Composition
        id="Scene01C"
        component={Scene01C}
        durationInFrames={100}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FridgeExplain"
        component={FridgeExplain}
        durationInFrames={720}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="SpaceExplain"
        component={SpaceExplain}
        durationInFrames={720}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="DamExplain"
        component={DamExplain}
        durationInFrames={DAM_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DamExplainV2"
        component={DamExplainV2}
        durationInFrames={DAM2_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dam3DTest"
        component={Dam3DTest}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Dam3DZack"
        component={Dam3DZack}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ShortHookA"
        component={ShortHookA}
        durationInFrames={380}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ShortStory"
        component={ShortStory}
        durationInFrames={total}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="FiverrGig"
        component={FiverrGig}
        durationInFrames={1518}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="TimelineRenderer"
        component={TimelineRenderer}
        durationInFrames={totalDuration}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* MotionKit: proof that the four motion-design libraries render in Remotion */}
      <Composition
        id="MotionKit"
        component={MotionKit}
        durationInFrames={480}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="MotionFiber"
        component={MotionFiber}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="MotionGradient"
        component={MotionGradient}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="MotionLiquidLogo"
        component={MotionLiquidLogo}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="MotionGlass"
        component={MotionGlass}
        durationInFrames={120}
        fps={30}
        width={1080}
        height={1080}
      />
      <Composition
        id="MotionTitle"
        component={MotionTitle}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
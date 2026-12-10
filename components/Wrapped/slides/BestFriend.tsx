import $ from "../utils/theme";
import type { SlideProps, SlideOptions } from "../internals/slidesHelper";
import Background from "../components/Background";
import CountUp from "react-countup";
import React from "react";
import { isEmpty } from "../slides";
import Snowfall from "react-snowfall";
import { useTimedValue } from "./Start";

export default function BestFriend({ data, isPaused }: SlideProps) {
  if(!data.individual.bestFriend) {
    return <></>
  }

  // Snowfall draws these onto a canvas, which throws on a broken image and
  // stops the animation, so only start it once the avatar has loaded.
  const profilePicture = data.individual.bestFriend.profile_picture;
  const [images, setImages] = React.useState<HTMLImageElement[] | null>(null);
  React.useEffect(() => {
    const img = document.createElement("img");
    img.style.cssText = "border-radius: 999px";
    img.onload = () => setImages([img]);
    img.src = profilePicture;
    return () => {
      img.onload = null;
    };
  }, [profilePicture]);

  const snowflakeSpeed = useTimedValue(
    (x) => Math.round((1.6 ** (x / 1000) / 550 + 3) * 100) / 100,
    0 as number,
    50,
    !!isPaused
  );

  return (
    <>
      <h2 {...$.title({ marginBottom: $.s4, marginTop: $.s6, textAlign: 'center' })}>💬</h2>
      <h1 {...$.title({ fontSize: "2.6em", color: $.white, textAlign: 'center' })}>
        Your HCB best friend was {data.individual.bestFriend.name} this year.
      </h1>
      <h2 {...$.headline({ marginBottom: $.s4, fontStyle: "italic", color: $.white, marginTop: $.s4, textAlign: 'center' })}>
        You commented on each other's transactions <CountUp end={data.individual.bestFriend.comments} /> time{data.individual.bestFriend.comments === 1 ? "" : "s"}.
      </h2>
      <Background />
      {images && <Snowfall
        images={images}
        speed={[snowflakeSpeed - 0.5, snowflakeSpeed + 0.5]}
        radius={[30, 80]}
        snowflakeCount={15}
        style={{
          animationPlayState: "paused",
          opacity: 1
        }}
      />}
    </>
  );
}

BestFriend.config = {
  bgImage: `linear-gradient(rgba(51, 142, 218) 0%, rgba(38, 102, 154) 75%)`,
  cache: () => ["https://cdn.hackclub.com/019c2575-98ca-79de-9f57-7ad5b3c85ed0/frame_2__2_.svg"],
  duration: 10_000,
  skipSlide: (data) => data.individual.bestFriend == null
} satisfies SlideOptions;

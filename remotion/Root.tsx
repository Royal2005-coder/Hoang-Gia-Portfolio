"use client";

import React from "react";
import { Composition } from "remotion";
import { HeroIntro, HERO_INTRO_DURATION } from "./compositions/HeroIntro";
import { MLOpsArchitecture, MLOPS_DURATION } from "./compositions/MLOpsArchitecture";
import { VeluraShowreel, VELURA_DURATION } from "./compositions/VeluraShowreel";
import { GrafanaDashboard, GRAFANA_DURATION } from "./compositions/GrafanaDashboard";
import { GitOpsPipeline, GITOPS_DURATION } from "./compositions/GitOpsPipeline";
import { TextToSQL, TEXTTOSQL_DURATION } from "./compositions/TextToSQL";

export const FPS = 30;
export const COMP_WIDTH = 1920;
export const COMP_HEIGHT = 1080;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HeroIntro"
        component={HeroIntro}
        durationInFrames={HERO_INTRO_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
      <Composition
        id="MLOpsArchitecture"
        component={MLOpsArchitecture}
        durationInFrames={MLOPS_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
      <Composition
        id="VeluraShowreel"
        component={VeluraShowreel}
        durationInFrames={VELURA_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
      <Composition
        id="GrafanaDashboard"
        component={GrafanaDashboard}
        durationInFrames={GRAFANA_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
      <Composition
        id="GitOpsPipeline"
        component={GitOpsPipeline}
        durationInFrames={GITOPS_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
      <Composition
        id="TextToSQL"
        component={TextToSQL}
        durationInFrames={TEXTTOSQL_DURATION}
        fps={FPS}
        width={COMP_WIDTH}
        height={COMP_HEIGHT}
      />
    </>
  );
};

import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
// Tight 3D transforms + blur filters: keep concurrency moderate for stable frames.
Config.setConcurrency(4);

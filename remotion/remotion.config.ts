import {Config} from '@remotion/cli/config';

// The workstation runs one heavy render/build at a time.
Config.setConcurrency(1);
Config.overrideWebpackConfig(config => ({...config, parallelism: 1}));

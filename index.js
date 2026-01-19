#!/usr/bin/env node

// node imports
const { createHash } = require("node:crypto");

const getSoundCloudDimensionsFromDevice = require("./src/getSoundCloudDimensionsFromDevice");
const buildArrayOfFilesInCurrentDirectory = require("./src/buildArrayOfFilesInCurrentDirectory");
const cropWithFfmpeg = require("./src/cropWithFfmpeg");

const { createSpinner } = require("nanospinner");

// external imports
const { Select, MultiSelect } = require("enquirer");

async function contint() {
	const files = await buildArrayOfFilesInCurrentDirectory();
	const devices = await getSoundCloudDimensionsFromDevice();

	if (files.length === 0) {
		console.error(
			"There are no mp4, mov, avi, wmv, mkv, or webm files in this directory!",
		);
		console.error(
			"Please run contint in a directory that includes that type of file.",
		);
		return;
	}

	const filesPrompt = new MultiSelect({
		name: "files",
		required: true,
		message: "Pick screen recordings to crop",
		choices: files,
	});

	const devicePrompt = new Select({
		name: "device",
		message: "Pick which device you screen recorded SoundCloud from",
		choices: devices,
		result() {
			return this.focused.value;
		},
	});

	const sizePrompt = new Select({
		name: "size",
		required: true,
		message: "Pick which size you want to output",
		choices: ["Square with Waveform", "Square with Title", "Full Visual"],
	});

	const filesAnswer = await filesPrompt.run();
	const deviceAnswer = await devicePrompt.run();
	const sizeAnswer = await sizePrompt.run();

	const yellow = {
		start: "\x1b[33m",
		end: "\x1b[0m",
	};

	const green = {
		start: "\x1b[32m",
		end: "\x1b[0m",
	};

	const red = {
		start: "\x1b[31m",
		end: "\x1b[0m",
	};

	try {
		for (const file of filesAnswer) {
			const spinner = createSpinner(
				`Processing ${yellow.start}${file}${yellow.end}`,
			).start();
			const callFfmpeg = await cropWithFfmpeg(file, deviceAnswer, sizeAnswer);
			if (callFfmpeg) {
				spinner.success(
					`Created ${green.start}./${callFfmpeg.newfilename}${green.end}!`,
				);
			} else {
				spinner.error(
					`Failed to process ${yellow.start}${file}${yellow.end} as ${red.start}${callFfmpeg.newfilename}${red.end}: ${callFfmpeg.stderr}!`,
				);
			}
		}
	} catch (err) {
		console.error("ffmpeg error: ", err);
	}
}

contint();

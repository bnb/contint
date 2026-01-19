const { exec } = require("node:child_process");
const path = require("node:path");

const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;

async function cropWithFfmpeg(file, device, size) {
	const resolvedFile = path.resolve(file);
	return new Promise((resolve, reject) => {
		const newfilename = `contint-${size.replace(" ", "-").replace(" ", "-").toLowerCase()}-edited-${Date.now()}.mp4`;
		const pixels = {
			outputWidth: 0,
			outputHeight: 0,
			leftOffset: 0,
			topOffset: 0,
		};

		if (size === "Square with Waveform") {
			pixels.outputWidth = device.w;
			pixels.outputHeight = device.w;
			pixels.leftOffset = 0;
			pixels.topOffset = device.ui.pixelBelowTopUI + 90;
		}

		if (size === "Square with Title") {
			pixels.outputWidth = device.w;
			pixels.outputHeight = device.w;
			pixels.leftOffset = 0;
			pixels.topOffset = device.ui.pixelAvoveTopUI - 25;
		}

		if (size === "Full Visual") {
			pixels.outputWidth = device.w;
			pixels.outputHeight =
				device.h - device.ui.highestAppPixel + device.ui.pixelAboveCommentBox;
			pixels.leftOffset = 0;
			pixels.topOffset = device.ui.highestAppPixel;
		}

		if (size === "Horizontal Rectangle") {
			pixels.outputWidth = device.w;
			pixels.outputHeight = device.w;
			pixels.leftOffset = 0;
			pixels.topOffset = device.ui.pixelAvoveTopUI - 25;
		}

		const ffmpegArgs = [
			"-i",
			`"${resolvedFile}"`, // input filename
			"-vf",
			`"crop=${pixels.outputWidth}:${pixels.outputHeight}:${pixels.leftOffset}:${pixels.topOffset}"`, // points to crop, piped in from device information
			newfilename, // make a unique filename
		];

		const command = `${ffmpegPath} ${ffmpegArgs.join(" ")}`;
		// console.log(command)

		const ffmpeg = exec(
			command,
			{ encoding: "UTF-8" },
			(error, stdout, stderr) => {
				if (error) {
					reject(new Error(error));
				}

				if (stdout) {
					resolve({ type: "stdout", stdout, newfilename });
				}

				if (stderr) {
					resolve({ type: "stderr", stderr, newfilename });
				}
			},
		);
	});
}

module.exports = cropWithFfmpeg;

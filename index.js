// node imports
const { spawnSync }  = require('node:child_process')
const { readdir } = require('node:fs/promises')
const { createHash } = require('node:crypto')
const { resolve } = require('node:path')

// external imports
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;
const { Select, MultiSelect } = require('enquirer');

async function getSoundCloudDimensionsFromDevice () {
	const deviceDimensons = [
		{
			name: 'iPhone 17 Pro',
			value: {
				w: 1206,
				h: 2622,
				ui: { pixelAvoveTopUI: 234, pixelBelowTopUI: 622, pixelAboveCommentBox: -610 }
			}
		}
	]

	return deviceDimensons
}

async function buildArrayOfFilesInCurrentDirectory () {
	const extensions = [ 'mp4', 'mov', 'avi', 'wmv', 'mkv', 'webm' ]

	const files = await readdir(__dirname)
	const filteredFiles = files.filter((file) => {
		for (const extension in extensions) {
			if(file.includes(extension)) {
				 return true
			}
		}
	})

	return filteredFiles
}

async function cropWithFfmpeg (file, device, size) {
	const resolvedFile = `"${resolve(file)}"`
	return new Promise((resolve, reject) => {
		const ffmpegArgs = [
			'-i', 
			resolvedFile, // input filename
			'-vf', 
			`"crop=${device.w}:${device.w}:${device.ui.pixelAvoveTopUI}:0"`, // points to crop, piped in from device information
			`contint-${size.toLowerCase()}-edited-${Date.now()}.mp4` // make a unique filename
		]

		console.log(ffmpegPath, ...ffmpegArgs)

		const ffmpeg = spawnSync(ffmpegPath, ffmpegArgs)

		if(ffmpeg.error) {
			reject(ffmpeg.error)
			return
		}

		if (ffmpeg.status === 0) {
			resolve()
		} else {
			const err = ffmpeg.stderr.toString() || `Exit code ${ffmpeg.status}`
			reject(new Error(err))
		}
	})
}

async function contint () {
	const files = await buildArrayOfFilesInCurrentDirectory()
	const devices = await getSoundCloudDimensionsFromDevice()

	if (files.length === 0) {
		console.error('There are no mp4, mov, avi, wmv, mkv, or webm files in this directory!')
		console.error('Please run contint in a directory that includes that type of file.')
		return
	}

	const filesPrompt = new MultiSelect({
		name: 'files',
		required: true,
		message: 'Pick screen recordings to crop',
		choices: files,

	})

	
	const devicePrompt = new Select({
		name: 'device',
		message: 'Pick which device you screen recorded SoundCloud from',
		choices: devices,
		result() {
			return this.focused.value
		}
	})

	const sizePrompt = new Select({
		name: 'size',
		required: true,
		message: 'Pick which size you want to output',
		choices: [
			'Square',
			'Vertical Rectangle',
			'Horizontal Rectangle'
		]
	})

	const filesAnswer = await filesPrompt.run()
	const deviceAnswer = await devicePrompt.run()
	const sizeAnswer = await sizePrompt.run()

	try {
		for(const file of filesAnswer) {
			const callFfmpeg = await cropWithFfmpeg(file, deviceAnswer, sizeAnswer)
		}
	} catch (err) {
		console.error('ffmpeg error: ', err)
	}
}

contint()
async function getSoundCloudDimensionsFromDevice() {
	const deviceDimensons = [
		{
			name: "iPhone 17 Pro",
			value: {
				w: 1206,
				h: 2622,
				ui: {
					highestAppPixel: 185,
					pixelAvoveTopUI: 234,
					pixelBelowTopUI: 622,
					pixelAboveCommentBox: -610,
				},
			},
		},
	];

	return deviceDimensons;
}

module.exports = getSoundCloudDimensionsFromDevice;

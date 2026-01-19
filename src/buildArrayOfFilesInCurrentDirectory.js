const { readdir } = require("node:fs/promises");
const { cwd } = require("node:process");

async function buildArrayOfFilesInCurrentDirectory() {
	const extensions = ["mp4", "mov", "avi", "wmv", "mkv", "webm"];

	const files = await readdir(cwd());
	const filteredFiles = files.filter((file) => {
		for (const extension in extensions) {
			if (file.includes(extension)) {
				return true;
			}
		}
		return false;
	});

	return filteredFiles;
}

module.exports = buildArrayOfFilesInCurrentDirectory;

import fs from "fs/promises";
import path from "path";

type File = {
  path: string;
};

export async function webcrack(
  code: string,
  outputDir: string
): Promise<File[]> {
  try {
    // Dynamic import to make webcrack optional
    const { webcrack: wc } = await import("webcrack");
    const cracked = await wc(code);
    await cracked.save(outputDir);

    const output = await fs.readdir(outputDir);
    return output
      .filter((file) => file.endsWith(".js"))
      .map((file) => ({ path: path.join(outputDir, file) }));
  } catch (error) {
    // If webcrack fails (e.g., isolated-vm not available on Node.js 24),
    // fallback to treating the input as a single file
    console.warn(
      "Warning: webcrack unavailable, treating input as single file"
    );

    // Create output directory if it doesn't exist
    await fs.mkdir(outputDir, { recursive: true });

    // Write the code as a single file
    const outputFile = path.join(outputDir, "index.js");
    await fs.writeFile(outputFile, code);

    return [{ path: outputFile }];
  }
}
